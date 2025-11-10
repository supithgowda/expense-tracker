import React, { useMemo, useState } from "react";
import { ThemeProvider, createTheme } from '@mui/material/styles';
import { CssBaseline, Container, AppBar, Toolbar, Typography, Box, Grid, Paper, Card, CardContent, CardHeader, Avatar, Chip, Button, TextField, Select, MenuItem, FormControl, InputLabel, Fab, LinearProgress, Divider } from '@mui/material';
import { AccountBalanceWallet, TrendingUp, PieChart, ListAlt, Add, Delete, AttachMoney, CalendarToday, Category, Sort, GetApp, Publish, Home, Info } from '@mui/icons-material';
import useLocalStorage from "./hooks/useLocalStorage";
import ExpenseForm from "./components/ExpenseForm";
import ExpenseList from "./components/ExpenseList";
import ExpenseChart from "./components/ExpenseChart";
import { getMonthKey } from "./utils/format";
import { sendExpenseNotification } from "./utils/email";

const theme = createTheme({
  palette: {
    primary: {
      main: '#6366f1', // Indigo
      light: '#a5b4fc',
      dark: '#4338ca',
    },
    secondary: {
      main: '#f59e0b', // Amber
      light: '#fcd34d',
      dark: '#d97706',
    },
    success: {
      main: '#10b981',
      light: '#34d399',
      dark: '#059669',
    },
    error: {
      main: '#ef4444',
      light: '#f87171',
      dark: '#dc2626',
    },
    warning: {
      main: '#f59e0b',
      light: '#fbbf24',
      dark: '#d97706',
    },
    info: {
      main: '#3b82f6',
      light: '#60a5fa',
      dark: '#2563eb',
    },
    background: {
      default: '#f0f4f8',
      paper: '#ffffff',
    },
    text: {
      primary: '#1e293b',
      secondary: '#64748b',
    },
  },
  typography: {
    fontFamily: '"Inter", "Roboto", "Helvetica", "Arial", sans-serif',
    h1: {
      fontSize: '3rem',
      fontWeight: 800,
      letterSpacing: '-0.03em',
      background: 'linear-gradient(135deg, #667eea 0%, #764ba2 50%, #f093fb 100%)',
      WebkitBackgroundClip: 'text',
      WebkitTextFillColor: 'transparent',
    },
    h4: {
      fontWeight: 700,
      letterSpacing: '-0.02em',
    },
    h5: {
      fontWeight: 700,
      letterSpacing: '-0.01em',
    },
    h6: {
      fontWeight: 600,
      letterSpacing: '-0.01em',
    },
  },
  shape: {
    borderRadius: 16,
  },
  components: {
    MuiCard: {
      styleOverrides: {
        root: {
          borderRadius: 20,
          boxShadow: '0 8px 32px rgba(0, 0, 0, 0.08), 0 4px 16px rgba(0, 0, 0, 0.04)',
          transition: 'all 0.4s cubic-bezier(0.4, 0, 0.2, 1)',
          background: 'rgba(255, 255, 255, 0.95)',
          backdropFilter: 'blur(10px)',
          border: '1px solid rgba(255, 255, 255, 0.8)',
          '&:hover': {
            boxShadow: '0 20px 40px rgba(0, 0, 0, 0.12), 0 8px 16px rgba(0, 0, 0, 0.08)',
            transform: 'translateY(-4px)',
          },
        },
      },
    },
    MuiButton: {
      styleOverrides: {
        root: {
          borderRadius: 12,
          textTransform: 'none',
          fontWeight: 600,
          padding: '10px 24px',
          fontSize: '0.95rem',
          transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
          '&:hover': {
            transform: 'translateY(-2px)',
            boxShadow: '0 8px 20px rgba(99, 102, 241, 0.35)',
          },
        },
        contained: {
          boxShadow: '0 4px 14px rgba(99, 102, 241, 0.25)',
          '&:hover': {
            boxShadow: '0 8px 24px rgba(99, 102, 241, 0.4)',
          },
        },
      },
    },
    MuiAppBar: {
      styleOverrides: {
        root: {
          background: 'linear-gradient(135deg, #667eea 0%, #764ba2 50%, #f093fb 100%)',
          boxShadow: '0 8px 32px rgba(102, 126, 234, 0.3)',
          backdropFilter: 'blur(10px)',
        },
      },
    },
    MuiTextField: {
      styleOverrides: {
        root: {
          '& .MuiOutlinedInput-root': {
            borderRadius: 12,
            transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
            '&:hover': {
              transform: 'translateY(-1px)',
            },
            '&.Mui-focused': {
              transform: 'translateY(-1px)',
              boxShadow: '0 4px 12px rgba(99, 102, 241, 0.2)',
            },
          },
        },
      },
    },
    MuiSelect: {
      styleOverrides: {
        root: {
          borderRadius: 12,
        },
      },
    },
    MuiChip: {
      styleOverrides: {
        root: {
          borderRadius: 8,
          fontWeight: 600,
          fontSize: '0.75rem',
        },
      },
    },
    MuiPaper: {
      styleOverrides: {
        root: {
          borderRadius: 16,
        },
      },
    },
  },
});

export default function App() {
  const [expenses, setExpenses] = useLocalStorage("expenses_v1", []);
  const [budget, setBudget] = useLocalStorage("budget_v1", 0);
  const [monthFilter, setMonthFilter] = useState(() => {
    const d = new Date();
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
  });
  const [categoryFilter, setCategoryFilter] = useState("All");
  const [sortOption, setSortOption] = useState("date-desc");

  const addExpense = async (expense) => {
    const e = {
      ...expense,
      amount: Number(expense.amount),
      date: new Date(expense.date).toISOString(),
      id: Date.now().toString(),
    };
    setExpenses((prev) => [e, ...prev]);

    // Calculate current month total after adding the new expense
    const currentMonthKey = getMonthKey(new Date(e.date));
    const currentMonthTotal = [...expenses, e]
      .filter((exp) => getMonthKey(new Date(exp.date)) === currentMonthKey)
      .reduce((sum, exp) => sum + Number(exp.amount), 0);

    // Send email notification
    const emailResult = await sendExpenseNotification(e, currentMonthTotal);
    alert(emailResult.message);
  };

  const removeExpense = (id) => setExpenses((prev) => prev.filter((e) => e.id !== id));

  const filteredExpenses = useMemo(() => {
    let filtered = expenses.filter((e) => getMonthKey(new Date(e.date)) === monthFilter);

    // Apply category filter
    if (categoryFilter !== "All") {
      filtered = filtered.filter((e) => e.category === categoryFilter);
    }

    // Apply sorting
    filtered.sort((a, b) => {
      switch (sortOption) {
        case "amount-asc":
          return Number(a.amount) - Number(b.amount);
        case "amount-desc":
          return Number(b.amount) - Number(a.amount);
        case "date-asc":
          return new Date(a.date) - new Date(b.date);
        case "date-desc":
        default:
          return new Date(b.date) - new Date(a.date);
      }
    });

    return filtered;
  }, [expenses, monthFilter, categoryFilter, sortOption]);

  const monthlyTotal = filteredExpenses.reduce((s, e) => s + Number(e.amount), 0);
  const budgetUsage = budget > 0 ? (monthlyTotal / budget) * 100 : 0;
  const isOverBudget = budget > 0 && monthlyTotal > budget;

  // Calculate previous month comparison
  const previousMonthTotal = useMemo(() => {
    const currentDate = new Date(monthFilter + '-01');
    const prevDate = new Date(currentDate.getFullYear(), currentDate.getMonth() - 1, 1);
    const prevMonthKey = `${prevDate.getFullYear()}-${String(prevDate.getMonth() + 1).padStart(2, "0")}`;
    return expenses
      .filter((e) => getMonthKey(new Date(e.date)) === prevMonthKey)
      .reduce((s, e) => s + Number(e.amount), 0);
  }, [expenses, monthFilter]);

  const monthComparison = useMemo(() => {
    if (previousMonthTotal === 0) return null;
    const difference = monthlyTotal - previousMonthTotal;
    const percentage = (difference / previousMonthTotal) * 100;
    return {
      difference,
      percentage: Math.abs(percentage),
      isIncrease: difference > 0,
      isDecrease: difference < 0
    };
  }, [monthlyTotal, previousMonthTotal]);

  const monthOptions = useMemo(() => {
    const months = [];
    const now = new Date();
    for (let i = 0; i < 12; i++) {
      const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
      months.push(getMonthKey(d));
    }
    expenses.forEach((e) => {
      const mk = getMonthKey(new Date(e.date));
      if (!months.includes(mk)) months.push(mk);
    });
    return months.sort((a, b) => b.localeCompare(a));
  }, [expenses]);

  // Export functions
  const exportToCSV = () => {
    const headers = ['Title', 'Amount', 'Category', 'Date', 'Note'];
    const csvContent = [
      headers.join(','),
      ...expenses.map(e => [
        `"${e.title}"`,
        e.amount,
        `"${e.category || 'Other'}"`,
        `"${new Date(e.date).toLocaleDateString()}"`,
        `"${e.note || ''}"`
      ].join(','))
    ].join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    const url = URL.createObjectURL(blob);
    link.setAttribute('href', url);
    link.setAttribute('download', `expenses_${new Date().toISOString().split('T')[0]}.csv`);
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const exportToJSON = () => {
    const jsonContent = JSON.stringify(expenses, null, 2);
    const blob = new Blob([jsonContent], { type: 'application/json;charset=utf-8;' });
    const link = document.createElement('a');
    const url = URL.createObjectURL(blob);
    link.setAttribute('href', url);
    link.setAttribute('download', `expenses_${new Date().toISOString().split('T')[0]}.json`);
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // Import function
  const importData = (event) => {
    const file = event.target.files[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        let importedExpenses = [];
        if (file.name.endsWith('.json')) {
          importedExpenses = JSON.parse(e.target.result);
        } else if (file.name.endsWith('.csv')) {
          const csvText = e.target.result;
          const lines = csvText.split('\n').filter(line => line.trim());
          const headers = lines[0].split(',').map(h => h.replace(/"/g, '').trim());
          importedExpenses = lines.slice(1).map(line => {
            const values = line.split(',').map(v => v.replace(/"/g, '').trim());
            return {
              title: values[0] || '',
              amount: parseFloat(values[1]) || 0,
              category: values[2] || 'Other',
              date: values[3] ? new Date(values[3]).toISOString() : new Date().toISOString(),
              note: values[4] || '',
              id: Date.now().toString() + Math.random().toString(36).substr(2, 9)
            };
          });
        }

        // Merge with existing expenses, avoiding duplicates by title and date
        const existingKeys = new Set(expenses.map(e => `${e.title}-${e.date}`));
        const newExpenses = importedExpenses.filter(e => !existingKeys.has(`${e.title}-${e.date}`));

        if (newExpenses.length > 0) {
          setExpenses(prev => [...prev, ...newExpenses]);
          alert(`Successfully imported ${newExpenses.length} new expenses.`);
        } else {
          alert('No new expenses to import (all were duplicates).');
        }
      } catch (error) {
        alert('Error importing file. Please check the file format.');
        console.error('Import error:', error);
      }
    };
    reader.readAsText(file);
    // Reset file input
    event.target.value = '';
  };

  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <AppBar position="static" elevation={0}>
        <Toolbar>
          <AccountBalanceWallet sx={{ mr: 2, fontSize: 28 }} />
          <Typography variant="h6" component="div" sx={{ flexGrow: 1, fontWeight: 700 }}>
            Expense Tracker
          </Typography>
          <Button color="inherit" startIcon={<Home />}>
            Home
          </Button>
          <Button color="inherit" startIcon={<Info />}>
            About
          </Button>
        </Toolbar>
      </AppBar>

      <Container maxWidth="xl" sx={{ py: 5 }}>
        <Box textAlign="center" mb={6}>
          <Typography variant="h1" component="h1" gutterBottom>
            💰 Smart Expense Tracker
          </Typography>
          <Typography variant="h5" color="text.secondary" sx={{ maxWidth: 700, mx: 'auto', fontWeight: 400, mt: 2, lineHeight: 1.6 }}>
            Take control of your finances with intelligent tracking and beautiful visualizations
          </Typography>
        </Box>

        <Grid container spacing={4}>
          {/* Left Panel */}
          <Grid item xs={12} lg={8}>
            <Card>
              <CardHeader
                avatar={<ListAlt color="primary" />}
                title="Manage Expenses"
                titleTypographyProps={{ variant: 'h5', fontWeight: 600 }}
              />
              <CardContent>
                <ExpenseForm addExpense={addExpense} />

                <Divider sx={{ my: 3 }} />

                {/* Budget Setting */}
                <Paper 
                  elevation={0}
                  sx={{ 
                    p: 3, 
                    background: 'linear-gradient(135deg, rgba(99, 102, 241, 0.08) 0%, rgba(139, 92, 246, 0.08) 100%)',
                    borderRadius: 3,
                    border: '1px solid rgba(99, 102, 241, 0.15)',
                  }}
                >
                  <Box display="flex" alignItems="center" mb={2} flexWrap="wrap" gap={2}>
                    <Box display="flex" alignItems="center" gap={1}>
                      <AttachMoney color="primary" sx={{ fontSize: 28 }} />
                      <Typography variant="h6" fontWeight={700} sx={{
                        background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                        WebkitBackgroundClip: 'text',
                        WebkitTextFillColor: 'transparent',
                      }}>
                        Monthly Budget:
                      </Typography>
                    </Box>
                    <TextField
                      type="number"
                      size="small"
                      value={budget}
                      onChange={(e) => setBudget(Number(e.target.value))}
                      placeholder="Set budget"
                      sx={{ 
                        width: { xs: '100%', sm: 150 },
                        '& .MuiOutlinedInput-root': {
                          backgroundColor: 'rgba(255, 255, 255, 0.9)',
                        },
                      }}
                    />
                  </Box>
                  {budget > 0 && (
                    <Box mb={2}>
                      <Box display="flex" justifyContent="space-between" alignItems="center" mb={1}>
                        <Typography variant="body2" color="text.secondary" fontWeight={500}>
                          Budget Usage
                        </Typography>
                        <Typography 
                          variant="body2" 
                          fontWeight={700}
                          color={isOverBudget ? 'error.main' : 'success.main'}
                        >
                          {budgetUsage.toFixed(1)}%
                        </Typography>
                      </Box>
                      <LinearProgress
                        variant="determinate"
                        value={Math.min(budgetUsage, 100)}
                        color={isOverBudget ? 'error' : budgetUsage > 80 ? 'warning' : 'success'}
                        sx={{ 
                          height: 12, 
                          borderRadius: 6,
                          backgroundColor: 'rgba(0, 0, 0, 0.05)',
                          '& .MuiLinearProgress-bar': {
                            borderRadius: 6,
                            background: isOverBudget 
                              ? 'linear-gradient(90deg, #ef4444 0%, #dc2626 100%)'
                              : budgetUsage > 80
                              ? 'linear-gradient(90deg, #f59e0b 0%, #d97706 100%)'
                              : 'linear-gradient(90deg, #10b981 0%, #059669 100%)',
                          },
                        }}
                      />
                      <Box display="flex" justifyContent="space-between" mt={1}>
                        <Typography variant="caption" color="text.secondary">
                          Spent: ₹{monthlyTotal.toFixed(2)}
                        </Typography>
                        <Typography variant="caption" color="text.secondary">
                          Remaining: ₹{Math.max(0, budget - monthlyTotal).toFixed(2)}
                        </Typography>
                      </Box>
                    </Box>
                  )}
                  <Box display="flex" flexDirection={{ xs: 'column', md: 'row' }} justifyContent="space-between" alignItems={{ xs: 'flex-start', md: 'center' }} gap={2}>
                    <Box display="flex" flexWrap="wrap" alignItems="center" gap={2}>
                      <FormControl size="small" sx={{ minWidth: 120 }}>
                        <InputLabel>View Month</InputLabel>
                        <Select
                          value={monthFilter}
                          label="View Month"
                          onChange={(e) => setMonthFilter(e.target.value)}
                        >
                          {monthOptions.map((m) => (
                            <MenuItem key={m} value={m}>
                              {m}
                            </MenuItem>
                          ))}
                        </Select>
                      </FormControl>
                      <FormControl size="small" sx={{ minWidth: 120 }}>
                        <InputLabel>Category</InputLabel>
                        <Select
                          value={categoryFilter}
                          label="Category"
                          onChange={(e) => setCategoryFilter(e.target.value)}
                        >
                          <MenuItem value="All">All</MenuItem>
                          <MenuItem value="Food">Food</MenuItem>
                          <MenuItem value="Transport">Transport</MenuItem>
                          <MenuItem value="Bills">Bills</MenuItem>
                          <MenuItem value="Entertainment">Entertainment</MenuItem>
                          <MenuItem value="Other">Other</MenuItem>
                        </Select>
                      </FormControl>
                      <FormControl size="small" sx={{ minWidth: 120 }}>
                        <InputLabel>Sort By</InputLabel>
                        <Select
                          value={sortOption}
                          label="Sort By"
                          onChange={(e) => setSortOption(e.target.value)}
                        >
                          <MenuItem value="date-desc">Newest First</MenuItem>
                          <MenuItem value="date-asc">Oldest First</MenuItem>
                          <MenuItem value="amount-desc">Highest Amount</MenuItem>
                          <MenuItem value="amount-asc">Lowest Amount</MenuItem>
                        </Select>
                      </FormControl>
                    </Box>
                    <Box 
                      textAlign={{ xs: 'left', md: 'right' }}
                      sx={{
                        background: 'linear-gradient(135deg, rgba(99, 102, 241, 0.1) 0%, rgba(139, 92, 246, 0.1) 100%)',
                        p: 2,
                        borderRadius: 2,
                        border: '1px solid rgba(99, 102, 241, 0.2)',
                      }}
                    >
                      <Typography 
                        variant="h5" 
                        fontWeight={800}
                        sx={{
                          background: isOverBudget 
                            ? 'linear-gradient(135deg, #ef4444 0%, #dc2626 100%)'
                            : 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                          WebkitBackgroundClip: 'text',
                          WebkitTextFillColor: 'transparent',
                          mb: 1,
                        }}
                      >
                        ₹{monthlyTotal.toFixed(2)}
                      </Typography>
                      {monthComparison && (
                        <Chip
                          size="small"
                          label={`${monthComparison.isIncrease ? '↑' : monthComparison.isDecrease ? '↓' : '→'} ${monthComparison.percentage.toFixed(1)}%`}
                          color={monthComparison.isIncrease ? 'error' : monthComparison.isDecrease ? 'success' : 'default'}
                          sx={{ 
                            mt: 0.5,
                            mb: 0.5,
                            fontWeight: 700,
                          }}
                        />
                      )}
                      <Typography variant="caption" color="text.secondary" display="block" sx={{ mt: 0.5 }}>
                        vs last month
                      </Typography>
                    </Box>
                  </Box>
                </Paper>

                <Box mt={3}>
                  {filteredExpenses.length > 0 ? (
                    <ExpenseList expenses={filteredExpenses} onDelete={removeExpense} />
                  ) : (
                    <Typography variant="body1" color="text.secondary" textAlign="center">
                      No expenses for this month yet. Add one below 👇
                    </Typography>
                  )}
                </Box>
              </CardContent>
            </Card>
          </Grid>

          {/* Right Panel */}
          <Grid 
            item 
            xs={12} 
            md={12}
            lg={4}
          >
            <Card
              sx={{
                position: { lg: 'sticky' },
                top: { lg: 20 },
                height: 'fit-content',
              }}
            >
              <CardHeader
                avatar={
                  <Avatar
                    sx={{
                      bgcolor: 'secondary.main',
                      background: 'linear-gradient(135deg, #f59e0b 0%, #d97706 100%)',
                    }}
                  >
                    <PieChart />
                  </Avatar>
                }
                title={
                  <Typography
                    variant="h5"
                    fontWeight={700}
                    sx={{
                      background: 'linear-gradient(135deg, #f59e0b 0%, #d97706 100%)',
                      WebkitBackgroundClip: 'text',
                      WebkitTextFillColor: 'transparent',
                    }}
                  >
                    Analytics & Insights
                  </Typography>
                }
              />
              <CardContent>
                <ExpenseChart expenses={filteredExpenses} allExpenses={expenses} />
              </CardContent>
            </Card>
          </Grid>
        </Grid>

        <Box textAlign="center" mt={8} py={4}>
          <Card 
            sx={{ 
              maxWidth: 700, 
              mx: 'auto', 
              p: 4,
              background: 'linear-gradient(135deg, rgba(255, 255, 255, 0.95) 0%, rgba(248, 250, 252, 0.95) 100%)',
              border: '1px solid rgba(99, 102, 241, 0.1)',
            }}
          >
            <Typography 
              variant="h5" 
              gutterBottom 
              sx={{ 
                fontWeight: 700,
                background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                WebkitBackgroundClip: 'text',
                WebkitTextFillColor: 'transparent',
                mb: 3,
              }}
            >
              📊 Data Management
            </Typography>
            <Box 
              display="flex" 
              flexDirection={{ xs: 'column', sm: 'row' }} 
              justifyContent="center" 
              gap={2} 
              mb={3}
            >
              <Button 
                variant="contained" 
                color="primary" 
                startIcon={<GetApp />} 
                onClick={exportToCSV} 
                sx={{ 
                  minWidth: 160,
                  py: 1.2,
                }}
              >
                Export CSV
              </Button>
              <Button 
                variant="contained" 
                color="secondary" 
                startIcon={<Publish />} 
                onClick={exportToJSON} 
                sx={{ 
                  minWidth: 160,
                  py: 1.2,
                }}
              >
                Export JSON
              </Button>
              <Button 
                variant="contained" 
                color="success" 
                component="label" 
                startIcon={<Publish />} 
                sx={{ 
                  minWidth: 160,
                  py: 1.2,
                }}
              >
                Import Data
                <input
                  type="file"
                  accept=".csv,.json"
                  onChange={importData}
                  style={{ display: 'none' }}
                />
              </Button>
            </Box>
            <Typography 
              variant="body2" 
              color="text.secondary"
              sx={{
                fontStyle: 'italic',
                opacity: 0.8,
              }}
            >
              💾 Data is saved locally in your browser (localStorage)
            </Typography>
          </Card>
        </Box>
      </Container>
    </ThemeProvider>
  );
}
