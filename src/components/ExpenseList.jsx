import React from "react";
import {
  Box,
  Typography,
  Card,
  CardContent,
  Chip,
  IconButton,
  Grid,
  Avatar,
  Divider,
} from '@mui/material';
import { Delete, AttachMoney } from '@mui/icons-material';

function formatDate(iso) {
  const d = new Date(iso);
  return d.toLocaleDateString('en-US', { 
    year: 'numeric', 
    month: 'short', 
    day: 'numeric' 
  });
}

export default function ExpenseList({ expenses, onDelete }) {
  if (!expenses.length) {
    return (
      <Box 
        textAlign="center" 
        py={6}
        sx={{
          background: 'linear-gradient(135deg, rgba(99, 102, 241, 0.05) 0%, rgba(139, 92, 246, 0.05) 100%)',
          borderRadius: 3,
          border: '2px dashed rgba(99, 102, 241, 0.2)',
        }}
      >
        <Typography variant="h6" color="text.secondary" fontWeight={500}>
          No expenses for this month yet.
        </Typography>
        <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
          Add one above to get started! 👆
        </Typography>
      </Box>
    );
  }

  const getCategoryColor = (category) => {
    const colors = {
      Food: { bg: '#fef3c7', color: '#92400e', icon: '🍕' },
      Transport: { bg: '#dbeafe', color: '#1e40af', icon: '🚗' },
      Bills: { bg: '#e5e7eb', color: '#374151', icon: '💡' },
      Entertainment: { bg: '#d1fae5', color: '#065f46', icon: '🎬' },
      Other: { bg: '#f3f4f6', color: '#4b5563', icon: '📦' },
    };
    return colors[category] || colors.Other;
  };

  return (
    <Box mt={3}>
      <Typography variant="h5" fontWeight={700} mb={3} sx={{
        background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
        WebkitBackgroundClip: 'text',
        WebkitTextFillColor: 'transparent',
      }}>
        📋 Expense List
      </Typography>
      
      <Grid container spacing={2}>
        {expenses.map((e, index) => {
          const categoryStyle = getCategoryColor(e.category);
          return (
            <Grid item xs={12} key={e.id}>
              <Card
                sx={{
                  background: 'linear-gradient(135deg, rgba(255, 255, 255, 0.9) 0%, rgba(255, 255, 255, 0.7) 100%)',
                  border: '1px solid rgba(99, 102, 241, 0.1)',
                  transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
                  '&:hover': {
                    transform: 'translateX(8px)',
                    boxShadow: '0 12px 24px rgba(99, 102, 241, 0.15)',
                    borderColor: 'rgba(99, 102, 241, 0.3)',
                  },
                }}
              >
                <CardContent>
                  <Box display="flex" alignItems="flex-start" justifyContent="space-between" gap={2}>
                    <Box display="flex" alignItems="flex-start" gap={2} flex={1}>
                      <Avatar
                        sx={{
                          bgcolor: categoryStyle.bg,
                          color: categoryStyle.color,
                          width: 48,
                          height: 48,
                          fontWeight: 700,
                          fontSize: '1.2rem',
                        }}
                      >
                        {categoryStyle.icon}
                      </Avatar>
                      
                      <Box flex={1}>
                        <Typography variant="h6" fontWeight={700} color="text.primary" gutterBottom>
                          {e.title}
                        </Typography>
                        
                        <Box display="flex" alignItems="center" gap={1.5} flexWrap="wrap" mb={1}>
                          <Chip
                            label={e.category}
                            size="small"
                            sx={{
                              bgcolor: categoryStyle.bg,
                              color: categoryStyle.color,
                              fontWeight: 600,
                              fontSize: '0.75rem',
                            }}
                          />
                          <Typography variant="body2" color="text.secondary" sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                            📅 {formatDate(e.date)}
                          </Typography>
                        </Box>
                        
                        {e.note && (
                          <Typography 
                            variant="body2" 
                            color="text.secondary" 
                            sx={{ 
                              fontStyle: 'italic',
                              mt: 0.5,
                              pl: 1,
                              borderLeft: '2px solid',
                              borderColor: 'primary.light',
                            }}
                          >
                            {e.note}
                          </Typography>
                        )}
                      </Box>
                    </Box>
                    
                    <Box display="flex" alignItems="center" gap={2}>
                      <Box 
                        textAlign="right"
                        sx={{
                          background: 'linear-gradient(135deg, rgba(99, 102, 241, 0.1) 0%, rgba(139, 92, 246, 0.1) 100%)',
                          px: 2,
                          py: 1,
                          borderRadius: 2,
                          border: '1px solid rgba(99, 102, 241, 0.2)',
                        }}
                      >
                        <Box display="flex" alignItems="center" gap={0.5}>
                          <AttachMoney sx={{ color: 'primary.main', fontSize: '1.2rem' }} />
                          <Typography 
                            variant="h6" 
                            fontWeight={800}
                            sx={{
                              background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                              WebkitBackgroundClip: 'text',
                              WebkitTextFillColor: 'transparent',
                            }}
                          >
                            {Number(e.amount).toFixed(2)}
                          </Typography>
                        </Box>
                      </Box>
                      
                      <IconButton
                        onClick={() => onDelete && onDelete(e.id)}
                        sx={{
                          bgcolor: 'error.light',
                          color: 'error.contrastText',
                          '&:hover': {
                            bgcolor: 'error.main',
                            transform: 'scale(1.1)',
                          },
                          transition: 'all 0.2s',
                        }}
                        size="small"
                      >
                        <Delete />
                      </IconButton>
                    </Box>
                  </Box>
                </CardContent>
              </Card>
            </Grid>
          );
        })}
      </Grid>
    </Box>
  );
}
