import { useState, useEffect } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, BarChart, Bar } from 'recharts';

interface ChartDataPoint {
  time: string;
  temperature: number;
  vibration: number;
  energy: number;
  timestamp: number;
}

interface ChartsProps {
  machines: Array<{
    id: string;
    name: string;
    runningHours: number;
    sensors: Array<{
      type: 'temperature' | 'vibration' | 'energy';
      value: number;
    }>;
  }>;
}

export default function Charts({ machines }: ChartsProps) {
  const [chartData, setChartData] = useState<ChartDataPoint[]>([]);
  const [runningHoursData, setRunningHoursData] = useState<any[]>([]);

  useEffect(() => {
    // Initialize with some historical data
    const now = new Date();
    const initialData: ChartDataPoint[] = [];
    
    for (let i = 29; i >= 0; i--) {
      const time = new Date(now.getTime() - i * 2000);
      initialData.push({
        time: time.toLocaleTimeString(),
        temperature: 70 + Math.random() * 10,
        vibration: 3 + Math.random() * 2,
        energy: 70 + Math.random() * 20,
        timestamp: time.getTime()
      });
    }
    
    setChartData(initialData);
  }, []);

  useEffect(() => {
    // Update chart data when machines data changes
    if (machines.length > 0) {
      const now = new Date();
      const newDataPoint: ChartDataPoint = {
        time: now.toLocaleTimeString(),
        temperature: machines[0]?.sensors.find(s => s.type === 'temperature')?.value || 0,
        vibration: machines[0]?.sensors.find(s => s.type === 'vibration')?.value || 0,
        energy: machines[0]?.sensors.find(s => s.type === 'energy')?.value || 0,
        timestamp: now.getTime()
      };

      setChartData(prev => {
        const updated = [...prev, newDataPoint];
        // Keep only last 30 data points
        return updated.slice(-30);
      });

      // Update running hours data
      const hoursData = machines.map(machine => ({
        name: machine.name.split(' ')[2] || machine.name, // Use last part of name for shorter labels
        hours: Math.round(machine.runningHours),
        efficiency: Math.round((machine.runningHours / 20000) * 100) // Simulated efficiency based on hours
      }));
      setRunningHoursData(hoursData);
    }
  }, [machines]);

  const customTooltip = ({ active, payload, label }: any) => {
    if (active && payload && payload.length) {
      return (
        <div className="bg-card border border-border rounded-lg p-3 shadow-lg">
          <p className="text-foreground font-medium">{`Time: ${label}`}</p>
          {payload.map((entry: any, index: number) => (
            <p key={index} style={{ color: entry.color }} className="text-sm">
              {`${entry.dataKey}: ${entry.value.toFixed(1)}${
                entry.dataKey === 'temperature' ? '°C' :
                entry.dataKey === 'vibration' ? ' mm/s' :
                ' kW'
              }`}
            </p>
          ))}
        </div>
      );
    }
    return null;
  };

  const runningHoursTooltip = ({ active, payload, label }: any) => {
    if (active && payload && payload.length) {
      return (
        <div className="bg-card border border-border rounded-lg p-3 shadow-lg">
          <p className="text-foreground font-medium">{`Machine: ${label}`}</p>
          <p className="text-primary text-sm">{`Running Hours: ${payload[0]?.value || 0}h`}</p>
          <p className="text-muted-foreground text-sm">{`Efficiency: ${payload[0]?.payload?.efficiency || 0}%`}</p>
        </div>
      );
    }
    return null;
  };

  return (
    <div className="grid grid-cols-1 xl:grid-cols-2 gap-4 sm:gap-6">
      {/* Temperature Trend Chart */}
      <Card>
        <CardHeader>
          <CardTitle>Temperature Trends</CardTitle>
          <CardDescription>Real-time temperature monitoring across all sensors</CardDescription>
        </CardHeader>
        <CardContent>
          <ResponsiveContainer width="100%" height={250}>
            <LineChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
              <XAxis 
                dataKey="time" 
                stroke="hsl(var(--muted-foreground))"
                fontSize={12}
                tick={{ fill: 'hsl(var(--muted-foreground))' }}
              />
              <YAxis 
                stroke="hsl(var(--muted-foreground))"
                fontSize={12}
                tick={{ fill: 'hsl(var(--muted-foreground))' }}
                domain={['dataMin - 5', 'dataMax + 5']}
              />
              <Tooltip content={customTooltip} />
              <Legend />
              <Line
                type="monotone"
                dataKey="temperature"
                stroke="hsl(var(--sensor-warning))"
                strokeWidth={2}
                dot={{ fill: 'hsl(var(--sensor-warning))', strokeWidth: 2, r: 3 }}
                activeDot={{ r: 5, fill: 'hsl(var(--sensor-warning))' }}
                name="Temperature (°C)"
              />
            </LineChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>

      {/* Vibration Pattern Chart */}
      <Card>
        <CardHeader>
          <CardTitle>Vibration Patterns</CardTitle>
          <CardDescription>Vibration levels and patterns analysis</CardDescription>
        </CardHeader>
        <CardContent>
          <ResponsiveContainer width="100%" height={250}>
            <LineChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
              <XAxis 
                dataKey="time" 
                stroke="hsl(var(--muted-foreground))"
                fontSize={12}
                tick={{ fill: 'hsl(var(--muted-foreground))' }}
              />
              <YAxis 
                stroke="hsl(var(--muted-foreground))"
                fontSize={12}
                tick={{ fill: 'hsl(var(--muted-foreground))' }}
                domain={[0, 'dataMax + 2']}
              />
              <Tooltip content={customTooltip} />
              <Legend />
              <Line
                type="monotone"
                dataKey="vibration"
                stroke="hsl(var(--primary))"
                strokeWidth={2}
                dot={{ fill: 'hsl(var(--primary))', strokeWidth: 2, r: 3 }}
                activeDot={{ r: 5, fill: 'hsl(var(--primary))' }}
                name="Vibration (mm/s)"
              />
            </LineChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>

      {/* Energy Consumption Chart */}
      <Card>
        <CardHeader>
          <CardTitle>Energy Consumption</CardTitle>
          <CardDescription>Power usage trends and efficiency monitoring</CardDescription>
        </CardHeader>
        <CardContent>
          <ResponsiveContainer width="100%" height={250}>
            <LineChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
              <XAxis 
                dataKey="time" 
                stroke="hsl(var(--muted-foreground))"
                fontSize={12}
                tick={{ fill: 'hsl(var(--muted-foreground))' }}
              />
              <YAxis 
                stroke="hsl(var(--muted-foreground))"
                fontSize={12}
                tick={{ fill: 'hsl(var(--muted-foreground))' }}
                domain={['dataMin - 10', 'dataMax + 10']}
              />
              <Tooltip content={customTooltip} />
              <Legend />
              <Line
                type="monotone"
                dataKey="energy"
                stroke="hsl(var(--sensor-normal))"
                strokeWidth={2}
                dot={{ fill: 'hsl(var(--sensor-normal))', strokeWidth: 2, r: 3 }}
                activeDot={{ r: 5, fill: 'hsl(var(--sensor-normal))' }}
                name="Energy (kW)"
              />
            </LineChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>

      {/* Running Hours Chart */}
      <Card>
        <CardHeader>
          <CardTitle>Machine Running Hours</CardTitle>
          <CardDescription>Total operational hours per machine</CardDescription>
        </CardHeader>
        <CardContent>
          <ResponsiveContainer width="100%" height={250}>
            <BarChart data={runningHoursData}>
              <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
              <XAxis 
                dataKey="name" 
                stroke="hsl(var(--muted-foreground))"
                fontSize={12}
                tick={{ fill: 'hsl(var(--muted-foreground))' }}
              />
              <YAxis 
                stroke="hsl(var(--muted-foreground))"
                fontSize={12}
                tick={{ fill: 'hsl(var(--muted-foreground))' }}
              />
              <Tooltip content={runningHoursTooltip} />
              <Legend />
              <Bar
                dataKey="hours"
                fill="hsl(var(--primary))"
                name="Running Hours"
                radius={[4, 4, 0, 0]}
              />
            </BarChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>
    </div>
  );
}
