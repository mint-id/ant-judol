import { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Shield, AlertTriangle, Monitor, Activity, Download, RefreshCw } from 'lucide-react';
import { DeviceList } from '@/components/dashboard/DeviceList';
import { BlockedContent } from '@/components/dashboard/BlockedContent';
import { Statistics } from '@/components/dashboard/Statistics';
import { RealtimeAlerts } from '@/components/dashboard/RealtimeAlerts';
import { useToast } from '@/hooks/use-toast';

export default function Dashboard() {
  const [devices, setDevices] = useState([]);
  const [logs, setLogs] = useState([]);
  const [stats, setStats] = useState({ totalBlocked: 0, activeDevices: 0, violations: 0 });
  const [loading, setLoading] = useState(true);
  const { toast } = useToast();

  const fetchData = async () => {
    setLoading(true);
    try {
      // TODO: Replace with your backend API endpoints
      const [devicesRes, logsRes, statsRes] = await Promise.all([
        fetch('/api/devices'),
        fetch('/api/logs'),
        fetch('/api/statistics')
      ]);

      if (devicesRes.ok) setDevices(await devicesRes.json());
      if (logsRes.ok) setLogs(await logsRes.json());
      if (statsRes.ok) setStats(await statsRes.json());
    } catch (error) {
      toast({
        title: "Connection Error",
        description: "Please connect to your backend API",
        variant: "destructive"
      });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
    const interval = setInterval(fetchData, 30000); // Refresh every 30s
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="min-h-screen bg-background">
      <header className="border-b">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <Shield className="h-8 w-8 text-primary" />
              <div>
                <h1 className="text-2xl font-bold">ANTI-JUDOL Dashboard</h1>
                <p className="text-sm text-muted-foreground">Campus Gambling Content Monitoring System</p>
              </div>
            </div>
            <div className="flex gap-2">
              <Button variant="outline" size="sm" onClick={fetchData}>
                <RefreshCw className="h-4 w-4 mr-2" />
                Refresh
              </Button>
              <Button variant="outline" size="sm">
                <Download className="h-4 w-4 mr-2" />
                Export Report
              </Button>
            </div>
          </div>
        </div>
      </header>

      <main className="container mx-auto px-4 py-6">
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4 mb-6">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Active Devices</CardTitle>
              <Monitor className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats.activeDevices}</div>
              <p className="text-xs text-muted-foreground">Extensions installed</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total Blocked</CardTitle>
              <Shield className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats.totalBlocked}</div>
              <p className="text-xs text-muted-foreground">Content items blocked today</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Violations</CardTitle>
              <AlertTriangle className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-destructive">{stats.violations}</div>
              <p className="text-xs text-muted-foreground">Attempted access</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">System Status</CardTitle>
              <Activity className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <Badge variant="default" className="bg-green-500">Operational</Badge>
              <p className="text-xs text-muted-foreground mt-2">All systems running</p>
            </CardContent>
          </Card>
        </div>

        <Tabs defaultValue="devices" className="space-y-4">
          <TabsList>
            <TabsTrigger value="devices">Devices</TabsTrigger>
            <TabsTrigger value="logs">Blocked Content</TabsTrigger>
            <TabsTrigger value="statistics">Statistics</TabsTrigger>
            <TabsTrigger value="alerts">Real-time Alerts</TabsTrigger>
          </TabsList>

          <TabsContent value="devices">
            <DeviceList devices={devices} loading={loading} />
          </TabsContent>

          <TabsContent value="logs">
            <BlockedContent logs={logs} loading={loading} />
          </TabsContent>

          <TabsContent value="statistics">
            <Statistics logs={logs} />
          </TabsContent>

          <TabsContent value="alerts">
            <RealtimeAlerts />
          </TabsContent>
        </Tabs>
      </main>
    </div>
  );
}
