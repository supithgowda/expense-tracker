import React, { useMemo } from "react";
import {
  Box,
  Typography,
  Card,
  CardContent,
  CardHeader,
  Avatar,
  Chip,
  List,
  ListItem,
  ListItemAvatar,
  ListItemText,
  Divider,
  Paper,
  Grid,
  Fade,
  Grow,
} from '@mui/material';
import { PieChart, Pie, Cell, Tooltip, Legend, ResponsiveContainer, LineChart, Line, XAxis, YAxis, CartesianGrid, BarChart, Bar } from "recharts";
import { TrendingUp, EmojiEvents, Category, ShowChart, AccountBalanceWallet, CalendarToday, TrendingDown } from '@mui/icons-material';

/* Modern color palette */
const COLORS = [
  "#6366f1", // Indigo
  "#10b981", // Green
  "#f59e0b", // Amber
  "#ef4444", // Red
  "#8b5cf6", // Purple
  "#ec4899", // Pink
  "#06b6d4", // Cyan
];

export default function ExpenseChart({ expenses = [], allExpenses = [] }) {
  // Calculate summary metrics
  const totalExpenses = useMemo(() => {
    return expenses.reduce((sum, e) => sum + Number(e.amount), 0);
  }, [expenses]);

  const averageDailySpend = useMemo(() => {
    if (expenses.length === 0) return 0;
    const uniqueDays = new Set(expenses.map(e => new Date(e.date).toDateString())).size;
    return uniqueDays > 0 ? totalExpenses / uniqueDays : 0;
  }, [expenses, totalExpenses]);

  const currentMonthTotal = useMemo(() => {
    const now = new Date();
    return expenses
      .filter(e => {
        const d = new Date(e.date);
        return d.getMonth() === now.getMonth() && d.getFullYear() === now.getFullYear();
      })
      .reduce((sum, e) => sum + Number(e.amount), 0);
  }, [expenses]);

  // pie data by category for the currently filtered expenses
  const pieData = useMemo(() => {
    const grouped = {};
    expenses.forEach((e) => {
      const cat = e.category || "Other";
      grouped[cat] = (grouped[cat] || 0) + Number(e.amount);
    });
    return Object.entries(grouped)
      .map(([name, value]) => ({ name, value }))
      .sort((a, b) => b.value - a.value);
  }, [expenses]);

  // monthly totals across allExpenses (for a line chart showing months)
  const lineData = useMemo(() => {
    const map = {};
    allExpenses.forEach((e) => {
      const d = new Date(e.date);
      const monthKey = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
      map[monthKey] = (map[monthKey] || 0) + Number(e.amount);
    });
    // convert to sorted array
    return Object.keys(map)
      .sort()
      .map((k) => ({ month: k, total: Math.round(map[k] * 100) / 100 }));
  }, [allExpenses]);

  // daily spending trend for current month
  const dailyTrendData = useMemo(() => {
    const map = {};
    expenses.forEach((e) => {
      const d = new Date(e.date);
      const dayKey = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
      map[dayKey] = (map[dayKey] || 0) + Number(e.amount);
    });
    // convert to sorted array
    return Object.keys(map)
      .sort()
      .map((k) => ({ day: k.split('-')[2], total: Math.round(map[k] * 100) / 100 }));
  }, [expenses]);

  // top 3 largest expenses
  const topExpenses = useMemo(() => {
    return [...expenses]
      .sort((a, b) => Number(b.amount) - Number(a.amount))
      .slice(0, 3);
  }, [expenses]);

  const getCategoryIcon = (category) => {
    const icons = {
      Food: "🍕",
      Transport: "🚗",
      Bills: "💡",
      Entertainment: "🎬",
      Other: "📦",
    };
    return icons[category] || "📦";
  };

  const getCategoryColor = (index) => COLORS[index % COLORS.length];

  return (
    <Box>
      {/* Summary Header Card */}
      <Fade in={true} timeout={500}>
        <Card
          sx={{
            mb: 4,
            background: 'linear-gradient(135deg, rgba(99, 102, 241, 0.1) 0%, rgba(139, 92, 246, 0.1) 100%)',
            border: '1px solid rgba(99, 102, 241, 0.2)',
            boxShadow: '0 8px 32px rgba(99, 102, 241, 0.1)',
          }}
        >
          <CardHeader
            avatar={
              <Avatar sx={{ bgcolor: 'primary.main' }}>
                <AccountBalanceWallet />
              </Avatar>
            }
            title={
              <Typography variant="h5" fontWeight={700} color="primary.main">
                💰 Expense Dashboard
              </Typography>
            }
            sx={{ pb: 2 }}
          />
          <CardContent>
            <Grid container spacing={3}>
              <Grid item xs={12} sm={4}>
                <Box textAlign="center">
                  <Typography variant="h4" fontWeight={800} color="primary.main">
                    ₹{totalExpenses.toFixed(2)}
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    Total Expenses
                  </Typography>
                </Box>
              </Grid>
              <Grid item xs={12} sm={4}>
                <Box textAlign="center">
                  <Typography variant="h4" fontWeight={800} color="success.main">
                    ₹{averageDailySpend.toFixed(2)}
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    Avg Daily Spend
                  </Typography>
                </Box>
              </Grid>
              <Grid item xs={12} sm={4}>
                <Box textAlign="center">
                  <Typography variant="h4" fontWeight={800} color="warning.main">
                    ₹{currentMonthTotal.toFixed(2)}
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    This Month
                  </Typography>
                </Box>
              </Grid>
            </Grid>
          </CardContent>
        </Card>
      </Fade>

      {/* Dashboard Grid Layout */}
      <Grid container spacing={3}>
        {/* Top 3 Largest Expenses */}
        {topExpenses.length > 0 && (
          <Grid item xs={12} md={6}>
            <Grow in={true} timeout={600}>
              <Card
                sx={{
                  height: '100%',
                  background: 'linear-gradient(135deg, rgba(245, 158, 11, 0.1) 0%, rgba(251, 191, 36, 0.1) 100%)',
                  border: '1px solid rgba(245, 158, 11, 0.2)',
                  transition: 'transform 0.3s ease-in-out',
                  '&:hover': {
                    transform: 'translateY(-4px)',
                    boxShadow: '0 12px 40px rgba(245, 158, 11, 0.2)',
                  },
                }}
              >
                <CardHeader
                  avatar={
                    <Avatar sx={{ bgcolor: 'warning.main' }}>
                      <EmojiEvents />
                    </Avatar>
                  }
                  title={
                    <Typography variant="h6" fontWeight={700}>
                      🏆 Top 3 Largest Expenses
                    </Typography>
                  }
                  sx={{ pb: 1 }}
                />
                <CardContent>
                  <List>
                    {topExpenses.map((expense, index) => (
                      <React.Fragment key={expense.id}>
                        <ListItem
                          sx={{
                            borderRadius: 2,
                            mb: 1,
                            bgcolor: index === 0
                              ? 'rgba(239, 68, 68, 0.1)'
                              : index === 1
                              ? 'rgba(245, 158, 11, 0.1)'
                              : 'rgba(59, 130, 246, 0.1)',
                            border: `1px solid ${index === 0 ? 'rgba(239, 68, 68, 0.2)' : index === 1 ? 'rgba(245, 158, 11, 0.2)' : 'rgba(59, 130, 246, 0.2)'}`,
                            transition: 'all 0.2s',
                            '&:hover': {
                              transform: 'translateX(4px)',
                              boxShadow: 2,
                            },
                          }}
                        >
                          <ListItemAvatar>
                            <Avatar
                              sx={{
                                bgcolor: index === 0 ? 'error.main' : index === 1 ? 'warning.main' : 'info.main',
                                fontWeight: 700,
                              }}
                            >
                              #{index + 1}
                            </Avatar>
                          </ListItemAvatar>
                          <ListItemText
                            primary={
                              <Typography variant="subtitle1" fontWeight={600}>
                                {expense.title}
                              </Typography>
                            }
                            secondary={
                              <Box display="flex" alignItems="center" gap={1} mt={0.5}>
                                <Chip
                                  label={expense.category}
                                  size="small"
                                  icon={<span>{getCategoryIcon(expense.category)}</span>}
                                  sx={{ height: 20, fontSize: '0.7rem' }}
                                />
                                <Typography variant="caption" color="text.secondary">
                                  {new Date(expense.date).toLocaleDateString()}
                                </Typography>
                              </Box>
                            }
                          />
                          <Typography variant="h6" fontWeight={800} color="primary.main">
                            ₹{Number(expense.amount).toFixed(2)}
                          </Typography>
                        </ListItem>
                        {index < topExpenses.length - 1 && <Divider variant="inset" component="li" />}
                      </React.Fragment>
                    ))}
                  </List>
                </CardContent>
              </Card>
            </Grow>
          </Grid>
        )}

        {/* Category Breakdown Pie Chart */}
        {pieData.length > 0 && (
          <Grid item xs={12} md={6}>
            <Grow in={true} timeout={700}>
              <Card
                sx={{
                  height: '100%',
                  background: 'linear-gradient(135deg, rgba(59, 130, 246, 0.1) 0%, rgba(99, 102, 241, 0.1) 100%)',
                  border: '1px solid rgba(59, 130, 246, 0.2)',
                  transition: 'transform 0.3s ease-in-out',
                  '&:hover': {
                    transform: 'translateY(-4px)',
                    boxShadow: '0 12px 40px rgba(59, 130, 246, 0.2)',
                  },
                }}
              >
                <CardHeader
                  avatar={
                    <Avatar sx={{ bgcolor: 'info.main' }}>
                      <Category />
                    </Avatar>
                  }
                  title={
                    <Typography variant="h6" fontWeight={700}>
                      📊 Category Breakdown
                    </Typography>
                  }
                  sx={{ pb: 1 }}
                />
                <CardContent>
                  <Box sx={{ width: "100%", height: 300 }}>
                    <ResponsiveContainer>
                      <PieChart>
                        <Pie
                          data={pieData}
                          dataKey="value"
                          nameKey="name"
                          cx="50%"
                          cy="50%"
                          outerRadius={100}
                          label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                          labelLine={false}
                        >
                          {pieData.map((entry, index) => (
                            <Cell key={`cell-${index}`} fill={getCategoryColor(index)} />
                          ))}
                        </Pie>
                        <Tooltip
                          formatter={(value) => [`₹${value.toFixed(2)}`, 'Amount']}
                          contentStyle={{
                            borderRadius: 12,
                            border: '1px solid rgba(99, 102, 241, 0.2)',
                          }}
                        />
                        <Legend
                          wrapperStyle={{ paddingTop: 20 }}
                          formatter={(value) => `${getCategoryIcon(value)} ${value}`}
                        />
                      </PieChart>
                    </ResponsiveContainer>
                  </Box>
                </CardContent>
              </Card>
            </Grow>
          </Grid>
        )}

        {/* Daily Spending Trend */}
        {dailyTrendData.length > 0 && (
          <Grid item xs={12} md={6}>
            <Grow in={true} timeout={800}>
              <Card
                sx={{
                  height: '100%',
                  background: 'linear-gradient(135deg, rgba(16, 185, 129, 0.1) 0%, rgba(34, 211, 153, 0.1) 100%)',
                  border: '1px solid rgba(16, 185, 129, 0.2)',
                  transition: 'transform 0.3s ease-in-out',
                  '&:hover': {
                    transform: 'translateY(-4px)',
                    boxShadow: '0 12px 40px rgba(16, 185, 129, 0.2)',
                  },
                }}
              >
                <CardHeader
                  avatar={
                    <Avatar sx={{ bgcolor: 'success.main' }}>
                      <TrendingUp />
                    </Avatar>
                  }
                  title={
                    <Typography variant="h6" fontWeight={700}>
                      📈 Daily Spending Trend
                    </Typography>
                  }
                  sx={{ pb: 1 }}
                />
                <CardContent>
                  <Box sx={{ width: "100%", height: 250 }}>
                    <ResponsiveContainer>
                      <LineChart data={dailyTrendData} margin={{ top: 10, right: 20, left: 0, bottom: 0 }}>
                        <CartesianGrid strokeDasharray="3 3" stroke="rgba(0, 0, 0, 0.05)" />
                        <XAxis
                          dataKey="day"
                          tick={{ fill: '#64748b', fontSize: 12 }}
                          stroke="#cbd5e1"
                        />
                        <YAxis
                          tick={{ fill: '#64748b', fontSize: 12 }}
                          stroke="#cbd5e1"
                        />
                        <Tooltip
                          formatter={(value) => [`₹${value.toFixed(2)}`, 'Amount']}
                          contentStyle={{
                            borderRadius: 12,
                            border: '1px solid rgba(16, 185, 129, 0.2)',
                            backgroundColor: 'rgba(255, 255, 255, 0.95)',
                          }}
                        />
                        <Line
                          type="monotone"
                          dataKey="total"
                          stroke="#10b981"
                          strokeWidth={3}
                          dot={{ fill: '#10b981', r: 5 }}
                          activeDot={{ r: 7 }}
                        />
                      </LineChart>
                    </ResponsiveContainer>
                  </Box>
                </CardContent>
              </Card>
            </Grow>
          </Grid>
        )}

        {/* Monthly Totals */}
        {lineData.length > 0 && (
          <Grid item xs={12}>
            <Grow in={true} timeout={900}>
              <Card
                sx={{
                  background: 'linear-gradient(135deg, rgba(99, 102, 241, 0.1) 0%, rgba(139, 92, 246, 0.1) 100%)',
                  border: '1px solid rgba(99, 102, 241, 0.2)',
                  transition: 'transform 0.3s ease-in-out',
                  '&:hover': {
                    transform: 'translateY(-4px)',
                    boxShadow: '0 12px 40px rgba(99, 102, 241, 0.2)',
                  },
                }}
              >
                <CardHeader
                  avatar={
                    <Avatar sx={{ bgcolor: 'primary.main' }}>
                      <ShowChart />
                    </Avatar>
                  }
                  title={
                    <Typography variant="h6" fontWeight={700}>
                      📅 Monthly Totals
                    </Typography>
                  }
                  sx={{ pb: 1 }}
                />
                <CardContent>
                  <Box sx={{ width: "100%", height: 250 }}>
                    <ResponsiveContainer>
                      <BarChart data={lineData} margin={{ top: 10, right: 20, left: 0, bottom: 0 }}>
                        <CartesianGrid strokeDasharray="3 3" stroke="rgba(0, 0, 0, 0.05)" />
                        <XAxis
                          dataKey="month"
                          tick={{ fill: '#64748b', fontSize: 12 }}
                          stroke="#cbd5e1"
                        />
                        <YAxis
                          tick={{ fill: '#64748b', fontSize: 12 }}
                          stroke="#cbd5e1"
                        />
                        <Tooltip
                          formatter={(value) => [`₹${value.toFixed(2)}`, 'Total']}
                          contentStyle={{
                            borderRadius: 12,
                            border: '1px solid rgba(99, 102, 241, 0.2)',
                            backgroundColor: 'rgba(255, 255, 255, 0.95)',
                          }}
                        />
                        <Bar
                          dataKey="total"
                          fill="url(#colorGradient)"
                          radius={[8, 8, 0, 0]}
                        />
                        <defs>
                          <linearGradient id="colorGradient" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="0%" stopColor="#667eea" stopOpacity={1} />
                            <stop offset="100%" stopColor="#764ba2" stopOpacity={1} />
                          </linearGradient>
                        </defs>
                      </BarChart>
                    </ResponsiveContainer>
                  </Box>
                </CardContent>
              </Card>
            </Grow>
          </Grid>
        )}
      </Grid>

      {pieData.length === 0 && dailyTrendData.length === 0 && lineData.length === 0 && (
        <Fade in={true} timeout={1000}>
          <Paper
            sx={{
              p: 4,
              textAlign: 'center',
              background: 'linear-gradient(135deg, rgba(99, 102, 241, 0.05) 0%, rgba(139, 92, 246, 0.05) 100%)',
              border: '2px dashed rgba(99, 102, 241, 0.2)',
              mt: 3,
            }}
          >
            <Typography variant="h6" color="text.secondary" gutterBottom>
              No data to display
            </Typography>
            <Typography variant="body2" color="text.secondary">
              Add some expenses to see beautiful charts and insights!
            </Typography>
          </Paper>
        </Fade>
      )}
    </Box>
  );
}
