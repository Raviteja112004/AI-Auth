import React, { useState, useEffect } from 'react';
import {
  Container,
  Paper,
  Typography,
  Box,
  Grid,
  Card,
  CardContent,
  AppBar,
  Toolbar,
  Button,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
} from '@mui/material';
import { useAuth } from '../contexts/AuthContext';
import { useNavigate } from 'react-router-dom';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
} from 'recharts';
import api from '../services/api';

const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042'];

const ModelMetrics = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [metrics, setMetrics] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchMetrics();
  }, []);

  const fetchMetrics = async () => {
    try {
      const response = await api.get('/ml/metrics');
      setMetrics(response.data);
    } catch (error) {
      console.error('Failed to fetch metrics:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return <Typography>Loading...</Typography>;
  }

  if (!metrics) {
    return (
      <Box>
        <Typography>Metrics not available</Typography>
      </Box>
    );
  }

  const confusionMatrixData = [
    { name: 'True Negative', value: metrics.confusion_matrix.true_negative },
    { name: 'True Positive', value: metrics.confusion_matrix.true_positive },
    { name: 'False Positive', value: metrics.confusion_matrix.false_positive },
    { name: 'False Negative', value: metrics.confusion_matrix.false_negative },
  ];

  const metricsData = [
    { name: 'Accuracy', value: (metrics.accuracy * 100).toFixed(2) + '%' },
    { name: 'Precision', value: (metrics.precision * 100).toFixed(2) + '%' },
    { name: 'Recall', value: (metrics.recall * 100).toFixed(2) + '%' },
    { name: 'F1 Score', value: (metrics.f1_score * 100).toFixed(2) + '%' },
    { name: 'ROC-AUC', value: (metrics.roc_auc * 100).toFixed(2) + '%' },
  ];

  return (
    <Box>
      <AppBar position="static">
        <Toolbar>
          <Typography variant="h6" sx={{ flexGrow: 1 }}>
            ML Model Metrics
          </Typography>
          <Button color="inherit" onClick={() => navigate('/dashboard')}>
            Dashboard
          </Button>
          {user?.role === 'ADMIN' && (
            <>
              <Button color="inherit" onClick={() => navigate('/admin')}>
                Admin
              </Button>
              <Button color="inherit" onClick={() => navigate('/logs')}>
                Logs
              </Button>
            </>
          )}
          <Button color="inherit" onClick={logout}>
            Logout
          </Button>
        </Toolbar>
      </AppBar>

      <Container maxWidth="lg" sx={{ mt: 4, mb: 4 }}>
        <Typography variant="h4" gutterBottom>
          Model Performance Metrics
        </Typography>

        <Grid container spacing={3} sx={{ mb: 4 }}>
          {metricsData.map((metric, idx) => (
            <Grid item xs={12} sm={6} md={2.4} key={idx}>
              <Card>
                <CardContent>
                  <Typography variant="h6" align="center">
                    {metric.value}
                  </Typography>
                  <Typography variant="body2" color="text.secondary" align="center">
                    {metric.name}
                  </Typography>
                </CardContent>
              </Card>
            </Grid>
          ))}
        </Grid>

        <Grid container spacing={3}>
          <Grid item xs={12} md={6}>
            <Paper sx={{ p: 2 }}>
              <Typography variant="h6" gutterBottom>
                Confusion Matrix
              </Typography>
              <ResponsiveContainer width="100%" height={300}>
                <PieChart>
                  <Pie
                    data={confusionMatrixData}
                    cx="50%"
                    cy="50%"
                    labelLine={false}
                    label={({ name, percent }) =>
                      `${name}: ${(percent * 100).toFixed(0)}%`
                    }
                    outerRadius={80}
                    fill="#8884d8"
                    dataKey="value"
                  >
                    {confusionMatrixData.map((entry, index) => (
                      <Cell
                        key={`cell-${index}`}
                        fill={COLORS[index % COLORS.length]}
                      />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            </Paper>
          </Grid>

          <Grid item xs={12} md={6}>
            <Paper sx={{ p: 2 }}>
              <Typography variant="h6" gutterBottom>
                Performance Metrics
              </Typography>
              <ResponsiveContainer width="100%" height={300}>
                <BarChart data={metricsData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="name" />
                  <YAxis />
                  <Tooltip />
                  <Legend />
                  <Bar dataKey="value" fill="#8884d8" />
                </BarChart>
              </ResponsiveContainer>
            </Paper>
          </Grid>
        </Grid>

        <Paper sx={{ p: 2, mt: 3 }}>
          <Typography variant="h6" gutterBottom>
            Model Information
          </Typography>
          <TableContainer>
            <Table>
              <TableBody>
                <TableRow>
                  <TableCell>
                    <strong>Model Name:</strong>
                  </TableCell>
                  <TableCell>{metrics.model_name}</TableCell>
                </TableRow>
                <TableRow>
                  <TableCell>
                    <strong>Training Date:</strong>
                  </TableCell>
                  <TableCell>
                    {new Date(metrics.training_date).toLocaleString()}
                  </TableCell>
                </TableRow>
                <TableRow>
                  <TableCell>
                    <strong>False Positives:</strong>
                  </TableCell>
                  <TableCell>{metrics.false_positives}</TableCell>
                </TableRow>
                <TableRow>
                  <TableCell>
                    <strong>False Negatives:</strong>
                  </TableCell>
                  <TableCell>{metrics.false_negatives}</TableCell>
                </TableRow>
              </TableBody>
            </Table>
          </TableContainer>
        </Paper>
      </Container>
    </Box>
  );
};

export default ModelMetrics;



