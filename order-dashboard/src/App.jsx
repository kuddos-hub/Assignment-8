import { useMemo, useState } from "react";
import {
  Box,
  Button,
  Card,
  CardContent,
  Chip,
  FormControl,
  Grid,
  InputLabel,
  MenuItem,
  Paper,
  Select,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Typography,
} from "@mui/material";
import {
  CartesianGrid,
  Cell,
  Legend,
  Line,
  LineChart,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { ORDERS_DATA } from "./ordersData";

const STATUS_CONFIG = {
  Completed: { color: "success", hex: "#16a34a" },
  Processing: { color: "info", hex: "#2563eb" },
  Pending: { color: "warning", hex: "#d97706" },
  Cancelled: { color: "error", hex: "#dc2626" },
};

const REFERENCE_TODAY = new Date("2026-12-11T23:59:59");

function isWithinDateRange(orderDateStr, rangeKey) {
  if (rangeKey === "all") return true;
  const orderDate = new Date(`${orderDateStr}T12:00:00`);
  const diffDays = (REFERENCE_TODAY - orderDate) / (1000 * 60 * 60 * 24);

  if (rangeKey === "7d") return diffDays >= 0 && diffDays <= 7;
  if (rangeKey === "30d") return diffDays >= 0 && diffDays <= 30;
  if (rangeKey === "year") return orderDate.getFullYear() === 2026;
  return true;
}

export default function App() {
  const [dateRange, setDateRange] = useState("all");
  const [category, setCategory] = useState("All");
  const [statusFilter, setStatusFilter] = useState("All");

  const categories = useMemo(() => {
    const unique = Array.from(new Set(ORDERS_DATA.map((o) => o.category)));
    return ["All", ...unique];
  }, []);

  const filteredOrders = useMemo(() => {
    return ORDERS_DATA.filter((order) => {
      const matchesDate = isWithinDateRange(order.date, dateRange);
      const matchesCategory = category === "All" || order.category === category;
      const matchesStatus = statusFilter === "All" || order.status === statusFilter;
      return matchesDate && matchesCategory && matchesStatus;
    });
  }, [dateRange, category, statusFilter]);

  const kpis = useMemo(() => {
    const totalRevenue = filteredOrders.reduce((sum, o) => sum + o.amount, 0);
    const totalSalesUnits = filteredOrders.reduce((sum, o) => sum + o.itemsCount, 0);
    const totalOrders = filteredOrders.length;
    const uniqueCustomers = new Set(filteredOrders.map((o) => o.customer)).size;

    return {
      totalRevenue,
      totalSalesUnits,
      totalOrders,
      uniqueCustomers,
    };
  }, [filteredOrders]);

  const trendData = useMemo(() => {
    const grouped = new Map();
    const sorted = [...filteredOrders].sort((a, b) => a.date.localeCompare(b.date));

    for (const order of sorted) {
      const current = grouped.get(order.date) || {
        date: order.date,
        revenue: 0,
        salesUnits: 0,
      };
      current.revenue += order.amount;
      current.salesUnits += order.itemsCount;
      grouped.set(order.date, current);
    }

    return Array.from(grouped.values());
  }, [filteredOrders]);

  const statusChartData = useMemo(() => {
    const counts = {
      Completed: 0,
      Processing: 0,
      Pending: 0,
      Cancelled: 0,
    };

    for (const order of filteredOrders) {
      if (counts[order.status] !== undefined) {
        counts[order.status] += 1;
      }
    }

    return Object.entries(counts)
      .filter(([, count]) => count > 0)
      .map(([name, value]) => ({
        name,
        value,
        color: STATUS_CONFIG[name]?.hex || "#64748b",
      }));
  }, [filteredOrders]);

  const resetFilters = () => {
    setDateRange("all");
    setCategory("All");
    setStatusFilter("All");
  };

  return (
    <Box sx={{ maxWidth: 1280, mx: "auto", px: { xs: 2, md: 3 }, py: 3 }}>
      <Box
        sx={{
          display: "flex",
          flexWrap: "wrap",
          justifyContent: "space-between",
          alignItems: "center",
          gap: 2,
          mb: 3,
        }}
      >
        <Box>
          <Typography variant="h4" fontWeight={700} color="text.primary">
            Order Management Analytics Dashboard
          </Typography>
          <Typography variant="body2" color="text.secondary">
            Track revenue, sales volume, orders, customers, status distribution &amp; trends
          </Typography>
        </Box>

        <Stack direction="row" spacing={1} flexWrap="wrap">
          {Object.entries(STATUS_CONFIG).map(([label, cfg]) => (
            <Chip
              key={label}
              label={label}
              color={cfg.color}
              size="small"
              variant="outlined"
            />
          ))}
        </Stack>
      </Box>

      <Paper sx={{ p: 2, mb: 3, borderRadius: 2 }}>
        <Grid container spacing={2} alignItems="center">
          <Grid size={{ xs: 12, sm: 4, md: 3 }}>
            <FormControl fullWidth size="small">
              <InputLabel id="date-range-label">Date Range</InputLabel>
              <Select
                labelId="date-range-label"
                value={dateRange}
                label="Date Range"
                onChange={(e) => setDateRange(e.target.value)}
              >
                <MenuItem value="all">All Dates</MenuItem>
                <MenuItem value="7d">Last 7 Days</MenuItem>
                <MenuItem value="30d">Last 30 Days</MenuItem>
                <MenuItem value="year">2026 (Full Year)</MenuItem>
              </Select>
            </FormControl>
          </Grid>

          <Grid size={{ xs: 12, sm: 4, md: 3 }}>
            <FormControl fullWidth size="small">
              <InputLabel id="category-label">Category</InputLabel>
              <Select
                labelId="category-label"
                value={category}
                label="Category"
                onChange={(e) => setCategory(e.target.value)}
              >
                {categories.map((cat) => (
                  <MenuItem key={cat} value={cat}>
                    {cat}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>
          </Grid>

          <Grid size={{ xs: 12, sm: 4, md: 3 }}>
            <FormControl fullWidth size="small">
              <InputLabel id="status-label">Order Status</InputLabel>
              <Select
                labelId="status-label"
                value={statusFilter}
                label="Order Status"
                onChange={(e) => setStatusFilter(e.target.value)}
              >
                <MenuItem value="All">All Statuses</MenuItem>
                <MenuItem value="Completed">Completed</MenuItem>
                <MenuItem value="Processing">Processing</MenuItem>
                <MenuItem value="Pending">Pending</MenuItem>
                <MenuItem value="Cancelled">Cancelled</MenuItem>
              </Select>
            </FormControl>
          </Grid>

          <Grid size={{ xs: 12, md: 3 }} sx={{ display: "flex", justifyContent: { md: "flex-end" } }}>
            <Button variant="outlined" onClick={resetFilters}>
              Reset Filters
            </Button>
          </Grid>
        </Grid>
      </Paper>

      <Grid container spacing={2.5} sx={{ mb: 3 }}>
        <Grid size={{ xs: 12, sm: 6, md: 3 }}>
          <Card sx={{ borderRadius: 2, height: "100%" }}>
            <CardContent>
              <Typography variant="subtitle2" color="text.secondary">
                Revenue
              </Typography>
              <Typography variant="h5" fontWeight={700} sx={{ mt: 1 }}>
                ₹{kpis.totalRevenue.toLocaleString("en-IN")}
              </Typography>
              <Typography variant="caption" color="text.secondary">
                Total order value in selection
              </Typography>
            </CardContent>
          </Card>
        </Grid>

        <Grid size={{ xs: 12, sm: 6, md: 3 }}>
          <Card sx={{ borderRadius: 2, height: "100%" }}>
            <CardContent>
              <Typography variant="subtitle2" color="text.secondary">
                Sales (Units Sold)
              </Typography>
              <Typography variant="h5" fontWeight={700} sx={{ mt: 1 }}>
                {kpis.totalSalesUnits}
              </Typography>
              <Typography variant="caption" color="text.secondary">
                Total items across filtered orders
              </Typography>
            </CardContent>
          </Card>
        </Grid>

        <Grid size={{ xs: 12, sm: 6, md: 3 }}>
          <Card sx={{ borderRadius: 2, height: "100%" }}>
            <CardContent>
              <Typography variant="subtitle2" color="text.secondary">
                Orders
              </Typography>
              <Typography variant="h5" fontWeight={700} sx={{ mt: 1 }}>
                {kpis.totalOrders}
              </Typography>
              <Typography variant="caption" color="text.secondary">
                Matching order count
              </Typography>
            </CardContent>
          </Card>
        </Grid>

        <Grid size={{ xs: 12, sm: 6, md: 3 }}>
          <Card sx={{ borderRadius: 2, height: "100%" }}>
            <CardContent>
              <Typography variant="subtitle2" color="text.secondary">
                Customers
              </Typography>
              <Typography variant="h5" fontWeight={700} sx={{ mt: 1 }}>
                {kpis.uniqueCustomers}
              </Typography>
              <Typography variant="caption" color="text.secondary">
                Unique customers in selection
              </Typography>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      <Grid container spacing={2.5} sx={{ mb: 3 }}>
        <Grid size={{ xs: 12, lg: 7 }}>
          <Paper sx={{ p: 2.5, borderRadius: 2, height: 380, display: "flex", flexDirection: "column" }}>
            <Typography variant="h6" fontWeight={600} gutterBottom>
              Revenue / Sales Trend (Line Chart)
            </Typography>
            {trendData.length === 0 ? (
              <Box sx={{ flex: 1, display: "flex", alignItems: "center", justifyContent: "center" }}>
                <Typography color="text.secondary">No trend data for selected filters.</Typography>
              </Box>
            ) : (
              <Box sx={{ flex: 1, minHeight: 0 }}>
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={trendData} margin={{ top: 10, right: 20, left: 0, bottom: 5 }}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="date" tick={{ fontSize: 12 }} />
                    <YAxis yAxisId="left" tick={{ fontSize: 12 }} />
                    <YAxis yAxisId="right" orientation="right" tick={{ fontSize: 12 }} />
                    <Tooltip />
                    <Legend />
                    <Line
                      yAxisId="left"
                      type="monotone"
                      dataKey="revenue"
                      name="Revenue (₹)"
                      stroke="#2563eb"
                      strokeWidth={2.5}
                      dot={{ r: 4 }}
                    />
                    <Line
                      yAxisId="right"
                      type="monotone"
                      dataKey="salesUnits"
                      name="Sales Units"
                      stroke="#16a34a"
                      strokeWidth={2}
                      dot={{ r: 4 }}
                    />
                  </LineChart>
                </ResponsiveContainer>
              </Box>
            )}
          </Paper>
        </Grid>

        <Grid size={{ xs: 12, lg: 5 }}>
          <Paper sx={{ p: 2.5, borderRadius: 2, height: 380, display: "flex", flexDirection: "column" }}>
            <Typography variant="h6" fontWeight={600} gutterBottom>
              Order Status Breakdown (Pie Chart)
            </Typography>
            {statusChartData.length === 0 ? (
              <Box sx={{ flex: 1, display: "flex", alignItems: "center", justifyContent: "center" }}>
                <Typography color="text.secondary">No status data for selected filters.</Typography>
              </Box>
            ) : (
              <Box sx={{ flex: 1, minHeight: 0 }}>
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={statusChartData}
                      dataKey="value"
                      nameKey="name"
                      cx="50%"
                      cy="50%"
                      outerRadius={105}
                      label={({ name, value }) => `${name}: ${value}`}
                    >
                      {statusChartData.map((entry) => (
                        <Cell key={entry.name} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip />
                    <Legend />
                  </PieChart>
                </ResponsiveContainer>
              </Box>
            )}
          </Paper>
        </Grid>
      </Grid>

      <Paper sx={{ p: 2.5, borderRadius: 2 }}>
        <Typography variant="h6" fontWeight={600} gutterBottom>
          Recent Orders ({filteredOrders.length})
        </Typography>

        <TableContainer>
          <Table size="small">
            <TableHead>
              <TableRow>
                <TableCell><strong>Order ID</strong></TableCell>
                <TableCell><strong>Date</strong></TableCell>
                <TableCell><strong>Customer</strong></TableCell>
                <TableCell><strong>Category</strong></TableCell>
                <TableCell align="right"><strong>Items</strong></TableCell>
                <TableCell align="right"><strong>Amount</strong></TableCell>
                <TableCell><strong>Status</strong></TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {filteredOrders.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={7} align="center" sx={{ py: 4 }}>
                    <Typography color="text.secondary">
                      No orders found for the current filter selection.
                    </Typography>
                  </TableCell>
                </TableRow>
              ) : (
                filteredOrders.map((order) => {
                  const statusInfo = STATUS_CONFIG[order.status] || {
                    color: "default",
                  };
                  return (
                    <TableRow key={order.id} hover>
                      <TableCell>{order.id}</TableCell>
                      <TableCell>{order.date}</TableCell>
                      <TableCell>{order.customer}</TableCell>
                      <TableCell>{order.category}</TableCell>
                      <TableCell align="right">{order.itemsCount}</TableCell>
                      <TableCell align="right">
                        ₹{order.amount.toLocaleString("en-IN")}
                      </TableCell>
                      <TableCell>
                        <Chip
                          label={order.status}
                          color={statusInfo.color}
                          size="small"
                        />
                      </TableCell>
                    </TableRow>
                  );
                })
              )}
            </TableBody>
          </Table>
        </TableContainer>
      </Paper>
    </Box>
  );
}