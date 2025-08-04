import { useState, useEffect, useCallback } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { 
  Activity, 
  Thermometer, 
  Zap, 
  Clock, 
  AlertTriangle, 
  CheckCircle2, 
  TrendingUp,
  Settings,
  Bell,
  Wrench
} from "lucide-react";
import { cn } from "@/lib/utils";
import Charts from "@/components/Charts";

interface SensorData {
  id: string;
  name: string;
  type: 'temperature' | 'vibration' | 'energy';
  value: number;
  unit: string;
  status: 'normal' | 'warning' | 'critical' | 'offline';
  lastUpdated: Date;
  trend: 'up' | 'down' | 'stable';
}

interface Machine {
  id: string;
  name: string;
  location: string;
  runningHours: number;
  efficiency: number;
  lastMaintenance: Date;
  nextMaintenance: Date;
  sensors: SensorData[];
}

interface Alert {
  id: string;
  type: 'warning' | 'critical' | 'maintenance';
  message: string;
  timestamp: Date;
  machineId: string;
  acknowledged: boolean;
}

const generateRandomValue = (base: number, variance: number): number => {
  return base + (Math.random() - 0.5) * variance;
};

const getSensorIcon = (type: string) => {
  switch (type) {
    case 'temperature': return Thermometer;
    case 'vibration': return Activity;
    case 'energy': return Zap;
    default: return Activity;
  }
};

const getSensorStatus = (type: string, value: number): SensorData['status'] => {
  switch (type) {
    case 'temperature':
      if (value > 85) return 'critical';
      if (value > 75) return 'warning';
      return 'normal';
    case 'vibration':
      if (value > 8) return 'critical';
      if (value > 6) return 'warning';
      return 'normal';
    case 'energy':
      if (value > 95) return 'warning';
      return 'normal';
    default:
      return 'normal';
  }
};

export default function Index() {
  const [machines, setMachines] = useState<Machine[]>([]);
  const [alerts, setAlerts] = useState<Alert[]>([]);
  const [simulationRunning, setSimulationRunning] = useState(true);
  const [anomalyMode, setAnomalyMode] = useState(false);

  const generateInitialMachines = useCallback((): Machine[] => {
    return [
      {
        id: 'motor-1',
        name: 'Production Motor A',
        location: 'Assembly Line 1',
        runningHours: 8247,
        efficiency: 94,
        lastMaintenance: new Date('2024-01-15'),
        nextMaintenance: new Date('2024-04-15'),
        sensors: [
          {
            id: 'temp-1',
            name: 'Motor Temperature',
            type: 'temperature',
            value: 72,
            unit: '°C',
            status: 'normal',
            lastUpdated: new Date(),
            trend: 'stable'
          },
          {
            id: 'vib-1',
            name: 'Vibration Level',
            type: 'vibration',
            value: 4.2,
            unit: 'mm/s',
            status: 'normal',
            lastUpdated: new Date(),
            trend: 'stable'
          },
          {
            id: 'energy-1',
            name: 'Power Consumption',
            type: 'energy',
            value: 78,
            unit: 'kW',
            status: 'normal',
            lastUpdated: new Date(),
            trend: 'stable'
          }
        ]
      },
      {
        id: 'pump-1',
        name: 'Hydraulic Pump B',
        location: 'Maintenance Bay',
        runningHours: 12456,
        efficiency: 87,
        lastMaintenance: new Date('2023-12-20'),
        nextMaintenance: new Date('2024-03-20'),
        sensors: [
          {
            id: 'temp-2',
            name: 'Pump Temperature',
            type: 'temperature',
            value: 65,
            unit: '°C',
            status: 'normal',
            lastUpdated: new Date(),
            trend: 'stable'
          },
          {
            id: 'vib-2',
            name: 'Vibration Level',
            type: 'vibration',
            value: 3.8,
            unit: 'mm/s',
            status: 'normal',
            lastUpdated: new Date(),
            trend: 'stable'
          },
          {
            id: 'energy-2',
            name: 'Power Consumption',
            type: 'energy',
            value: 45,
            unit: 'kW',
            status: 'normal',
            lastUpdated: new Date(),
            trend: 'stable'
          }
        ]
      },
      {
        id: 'compressor-1',
        name: 'Air Compressor C',
        location: 'Workshop Floor',
        runningHours: 15780,
        efficiency: 91,
        lastMaintenance: new Date('2024-01-05'),
        nextMaintenance: new Date('2024-04-05'),
        sensors: [
          {
            id: 'temp-3',
            name: 'Compressor Temperature',
            type: 'temperature',
            value: 68,
            unit: '°C',
            status: 'normal',
            lastUpdated: new Date(),
            trend: 'stable'
          },
          {
            id: 'vib-3',
            name: 'Vibration Level',
            type: 'vibration',
            value: 5.1,
            unit: 'mm/s',
            status: 'normal',
            lastUpdated: new Date(),
            trend: 'stable'
          },
          {
            id: 'energy-3',
            name: 'Power Consumption',
            type: 'energy',
            value: 62,
            unit: 'kW',
            status: 'normal',
            lastUpdated: new Date(),
            trend: 'stable'
          }
        ]
      }
    ];
  }, []);

  useEffect(() => {
    const initialMachines = generateInitialMachines();
    setMachines(initialMachines);
  }, [generateInitialMachines]);

  useEffect(() => {
    if (!simulationRunning) return;

    const interval = setInterval(() => {
      setMachines(prevMachines => 
        prevMachines.map(machine => ({
          ...machine,
          runningHours: machine.runningHours + (1/60), // Increment by 1 minute
          sensors: machine.sensors.map(sensor => {
            let newValue = sensor.value;
            let variance = 2;

            if (anomalyMode && machine.id === 'motor-1' && sensor.type === 'temperature') {
              // Simulate overheating
              newValue = Math.min(95, sensor.value + 0.5);
              variance = 1;
            } else {
              // Normal simulation
              switch (sensor.type) {
                case 'temperature':
                  newValue = generateRandomValue(sensor.value, variance);
                  newValue = Math.max(20, Math.min(100, newValue));
                  break;
                case 'vibration':
                  newValue = generateRandomValue(sensor.value, variance * 0.5);
                  newValue = Math.max(0, Math.min(15, newValue));
                  break;
                case 'energy':
                  newValue = generateRandomValue(sensor.value, variance * 2);
                  newValue = Math.max(0, Math.min(120, newValue));
                  break;
              }
            }

            const newStatus = getSensorStatus(sensor.type, newValue);
            const trend = newValue > sensor.value + 0.1 ? 'up' : 
                         newValue < sensor.value - 0.1 ? 'down' : 'stable';

            // Generate alerts for critical conditions
            if (newStatus === 'critical' && sensor.status !== 'critical') {
              const newAlert: Alert = {
                id: `alert-${Date.now()}-${sensor.id}`,
                type: 'critical',
                message: `${sensor.name} in ${machine.name} has reached critical levels: ${newValue.toFixed(1)}${sensor.unit}`,
                timestamp: new Date(),
                machineId: machine.id,
                acknowledged: false
              };
              setAlerts(prev => [newAlert, ...prev].slice(0, 10));

              // Enhanced anomaly detection alerts
              triggerAnomalyAlert(`CRITICAL ANOMALY DETECTED: ${sensor.name} in ${machine.name}`, newValue, sensor.unit);
            }

            return {
              ...sensor,
              value: newValue,
              status: newStatus,
              trend,
              lastUpdated: new Date()
            };
          })
        }))
      );
    }, 2000);

    return () => clearInterval(interval);
  }, [simulationRunning, anomalyMode]);

  // Check for predictive maintenance
  useEffect(() => {
    const checkMaintenance = () => {
      machines.forEach(machine => {
        const daysUntilMaintenance = Math.ceil(
          (machine.nextMaintenance.getTime() - new Date().getTime()) / (1000 * 60 * 60 * 24)
        );

        if (daysUntilMaintenance <= 7 && daysUntilMaintenance > 0) {
          const existingAlert = alerts.find(alert => 
            alert.type === 'maintenance' && alert.machineId === machine.id
          );

          if (!existingAlert) {
            const maintenanceAlert: Alert = {
              id: `maintenance-${Date.now()}-${machine.id}`,
              type: 'maintenance',
              message: `${machine.name} scheduled for maintenance in ${daysUntilMaintenance} days. Consider scheduling preventive service.`,
              timestamp: new Date(),
              machineId: machine.id,
              acknowledged: false
            };
            setAlerts(prev => [maintenanceAlert, ...prev].slice(0, 10));
          }
        }
      });
    };

    const maintenanceInterval = setInterval(checkMaintenance, 30000);
    return () => clearInterval(maintenanceInterval);
  }, [machines, alerts]);

  const acknowledgeAlert = (alertId: string) => {
    setAlerts(prev => 
      prev.map(alert => 
        alert.id === alertId ? { ...alert, acknowledged: true } : alert
      )
    );
  };

  const triggerAnomaly = () => {
    setAnomalyMode(true);
    setTimeout(() => setAnomalyMode(false), 15000); // Reset after 15 seconds
  };

  const getStatusColor = (status: SensorData['status']) => {
    switch (status) {
      case 'normal': return 'text-sensor-normal';
      case 'warning': return 'text-sensor-warning';
      case 'critical': return 'text-sensor-critical';
      case 'offline': return 'text-sensor-offline';
      default: return 'text-muted-foreground';
    }
  };

  const getStatusBadgeVariant = (status: SensorData['status']) => {
    switch (status) {
      case 'normal': return 'default';
      case 'warning': return 'secondary';
      case 'critical': return 'destructive';
      case 'offline': return 'outline';
      default: return 'outline';
    }
  };

  const unacknowledgedAlerts = alerts.filter(alert => !alert.acknowledged);

  // Enhanced anomaly alert system
  const triggerAnomalyAlert = (message: string, value: number, unit: string) => {
    // Audio alert
    const audioContext = new (window.AudioContext || (window as any).webkitAudioContext)();
    const oscillator = audioContext.createOscillator();
    const gainNode = audioContext.createGain();

    oscillator.connect(gainNode);
    gainNode.connect(audioContext.destination);

    oscillator.frequency.value = 800; // High frequency for urgency
    oscillator.type = 'square';

    gainNode.gain.setValueAtTime(0.3, audioContext.currentTime);
    gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.5);

    oscillator.start(audioContext.currentTime);
    oscillator.stop(audioContext.currentTime + 0.5);

    // Repeat the sound 3 times
    setTimeout(() => {
      const osc2 = audioContext.createOscillator();
      const gain2 = audioContext.createGain();
      osc2.connect(gain2);
      gain2.connect(audioContext.destination);
      osc2.frequency.value = 800;
      osc2.type = 'square';
      gain2.gain.setValueAtTime(0.3, audioContext.currentTime);
      gain2.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.5);
      osc2.start();
      osc2.stop(audioContext.currentTime + 0.5);
    }, 600);

    setTimeout(() => {
      const osc3 = audioContext.createOscillator();
      const gain3 = audioContext.createGain();
      osc3.connect(gain3);
      gain3.connect(audioContext.destination);
      osc3.frequency.value = 800;
      osc3.type = 'square';
      gain3.gain.setValueAtTime(0.3, audioContext.currentTime);
      gain3.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.5);
      osc3.start();
      osc3.stop(audioContext.currentTime + 0.5);
    }, 1200);

    // Browser notification
    if ('Notification' in window) {
      if (Notification.permission === 'granted') {
        new Notification('🚨 Industrial IoT Alert', {
          body: `${message}\nValue: ${value.toFixed(1)}${unit}`,
          icon: '/placeholder.svg',
          tag: 'anomaly-alert',
          requireInteraction: true
        });
      } else if (Notification.permission !== 'denied') {
        Notification.requestPermission().then(permission => {
          if (permission === 'granted') {
            new Notification('🚨 Industrial IoT Alert', {
              body: `${message}\nValue: ${value.toFixed(1)}${unit}`,
              icon: '/placeholder.svg',
              tag: 'anomaly-alert',
              requireInteraction: true
            });
          }
        });
      }
    }

    // Flash the document title
    const originalTitle = document.title;
    let flashCount = 0;
    const flashInterval = setInterval(() => {
      document.title = flashCount % 2 === 0 ? '🚨 CRITICAL ALERT' : originalTitle;
      flashCount++;
      if (flashCount >= 10) {
        clearInterval(flashInterval);
        document.title = originalTitle;
      }
    }, 500);
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b border-border bg-card">
        <div className="container mx-auto px-4 sm:px-6 py-4">
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between space-y-4 sm:space-y-0">
            <div className="flex items-center space-x-4">
              <div className="flex items-center space-x-2">
                <Settings className="h-6 w-6 sm:h-8 sm:w-8 text-primary" />
                <div>
                  <h1 className="text-xl sm:text-2xl font-bold text-foreground">NexGen Factory</h1>
                  <p className="text-xs sm:text-sm text-muted-foreground">IoT Monitoring Dashboard</p>
                </div>
              </div>
            </div>
            <div className="flex flex-wrap items-center gap-2 sm:gap-4">
              <div className="flex items-center space-x-2">
                <div className={cn(
                  "h-2 w-2 rounded-full",
                  simulationRunning ? "bg-sensor-normal animate-pulse" : "bg-sensor-offline"
                )} />
                <span className="text-xs sm:text-sm text-muted-foreground">
                  {simulationRunning ? "Live Data" : "Offline"}
                </span>
              </div>
              <Button
                variant="outline"
                size="sm"
                onClick={() => setSimulationRunning(!simulationRunning)}
              >
                {simulationRunning ? "Pause" : "Resume"}
              </Button>
              <Button
                variant="destructive"
                size="sm"
                onClick={triggerAnomaly}
                disabled={anomalyMode}
                className="text-xs"
              >
                {anomalyMode ? "Simulating..." : "Trigger Anomaly"}
              </Button>
              <div className="relative">
                <Bell className="h-5 w-5 text-muted-foreground" />
                {unacknowledgedAlerts.length > 0 && (
                  <Badge className="absolute -top-2 -right-2 h-5 w-5 rounded-full p-0 text-xs">
                    {unacknowledgedAlerts.length}
                  </Badge>
                )}
              </div>
            </div>
          </div>
        </div>
      </header>

      <div className="container mx-auto px-4 sm:px-6 py-4 sm:py-6 space-y-4 sm:space-y-6">
        {/* Alerts Section */}
        {unacknowledgedAlerts.length > 0 && (
          <div className="space-y-2">
            {unacknowledgedAlerts.slice(0, 3).map(alert => (
              <Alert key={alert.id} className={cn(
                "border-l-4 transition-all duration-300",
                alert.type === 'critical' ? "border-l-destructive bg-destructive/5 animate-pulse" :
                alert.type === 'warning' ? "border-l-warning bg-warning/5" :
                "border-l-info bg-info/5"
              )}>
                <AlertTriangle className="h-4 w-4" />
                <AlertTitle className="flex items-center justify-between">
                  <span>{alert.type === 'critical' ? 'Critical Alert' : 
                         alert.type === 'warning' ? 'Warning' : 'Maintenance Notice'}</span>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => acknowledgeAlert(alert.id)}
                  >
                    Acknowledge
                  </Button>
                </AlertTitle>
                <AlertDescription>
                  {alert.message}
                  <div className="text-xs text-muted-foreground mt-1">
                    {alert.timestamp.toLocaleTimeString()}
                  </div>
                </AlertDescription>
              </Alert>
            ))}
          </div>
        )}

        {/* Machines Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-6">
          {machines.map(machine => (
            <Card key={machine.id} className={cn(
              "bg-card border-border transition-all duration-300",
              machine.sensors.some(s => s.status === 'critical') ? "border-destructive border-2 animate-pulse shadow-lg shadow-destructive/20" : ""
            )}>
              <CardHeader className="pb-4">
                <div className="flex items-start justify-between">
                  <div>
                    <CardTitle className="text-lg">{machine.name}</CardTitle>
                    <CardDescription>{machine.location}</CardDescription>
                  </div>
                  <Badge variant={
                    machine.efficiency > 90 ? "default" : 
                    machine.efficiency > 80 ? "secondary" : "destructive"
                  }>
                    {machine.efficiency}% efficiency
                  </Badge>
                </div>
                <div className="flex flex-col sm:flex-row sm:items-center sm:space-x-4 space-y-1 sm:space-y-0 text-sm text-muted-foreground">
                  <div className="flex items-center space-x-1">
                    <Clock className="h-4 w-4" />
                    <span>{machine.runningHours.toFixed(0)}h runtime</span>
                  </div>
                  <div className="flex items-center space-x-1">
                    <Wrench className="h-4 w-4" />
                    <span>
                      {Math.ceil((machine.nextMaintenance.getTime() - new Date().getTime()) / (1000 * 60 * 60 * 24))}d to maintenance
                    </span>
                  </div>
                </div>
              </CardHeader>
              <CardContent className="space-y-4">
                {machine.sensors.map(sensor => {
                  const Icon = getSensorIcon(sensor.type);
                  return (
                    <div key={sensor.id} className="flex items-center justify-between">
                      <div className="flex items-center space-x-3">
                        <div className={cn(
                          "p-2 rounded-lg",
                          sensor.status === 'normal' ? "bg-sensor-normal/10" :
                          sensor.status === 'warning' ? "bg-sensor-warning/10" :
                          sensor.status === 'critical' ? "bg-sensor-critical/10" :
                          "bg-muted"
                        )}>
                          <Icon className={cn("h-4 w-4", getStatusColor(sensor.status))} />
                        </div>
                        <div>
                          <p className="font-medium text-sm">{sensor.name}</p>
                          <div className="flex items-center space-x-2">
                            <Badge variant={getStatusBadgeVariant(sensor.status)} className="text-xs">
                              {sensor.status}
                            </Badge>
                            <span className="text-xs text-muted-foreground">
                              {sensor.lastUpdated.toLocaleTimeString()}
                            </span>
                          </div>
                        </div>
                      </div>
                      <div className="text-right">
                        <div className="flex items-center space-x-1">
                          <span className={cn("font-mono font-semibold", getStatusColor(sensor.status))}>
                            {sensor.value.toFixed(1)}
                          </span>
                          <span className="text-sm text-muted-foreground">{sensor.unit}</span>
                          {sensor.trend === 'up' && <TrendingUp className="h-3 w-3 text-sensor-warning" />}
                          {sensor.trend === 'down' && <TrendingUp className="h-3 w-3 text-sensor-normal rotate-180" />}
                          {sensor.trend === 'stable' && <CheckCircle2 className="h-3 w-3 text-muted-foreground" />}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Charts Section */}
        <div className="space-y-4 sm:space-y-6">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-xl sm:text-2xl font-bold text-foreground">Analytics & Trends</h2>
              <p className="text-sm sm:text-base text-muted-foreground">Historical data and patterns analysis</p>
            </div>
          </div>
          <Charts machines={machines} />
        </div>

        {/* System Status */}
        <Card>
          <CardHeader>
            <CardTitle>System Overview</CardTitle>
            <CardDescription>Real-time monitoring system status</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div className="text-center">
                <div className="text-2xl font-bold text-sensor-normal">{machines.length}</div>
                <div className="text-sm text-muted-foreground">Active Machines</div>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold text-sensor-warning">
                  {machines.reduce((sum, m) => sum + m.sensors.filter(s => s.status === 'warning').length, 0)}
                </div>
                <div className="text-sm text-muted-foreground">Warnings</div>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold text-sensor-critical">
                  {machines.reduce((sum, m) => sum + m.sensors.filter(s => s.status === 'critical').length, 0)}
                </div>
                <div className="text-sm text-muted-foreground">Critical Issues</div>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold text-primary">
                  {Math.round(machines.reduce((sum, m) => sum + m.efficiency, 0) / machines.length)}%
                </div>
                <div className="text-sm text-muted-foreground">Avg Efficiency</div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
