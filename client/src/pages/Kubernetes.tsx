import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Network,
  Server,
  Box,
  Search,
  RefreshCw,
  Activity,
  CheckCircle2,
  AlertCircle,
  Clock,
  Plus,
} from "lucide-react";
import { useState } from "react";
import { trpc } from "@/lib/trpc";
import { toast } from "sonner";
import DeploymentWizard from "@/components/DeploymentWizard";
import {
  Dialog,
  DialogContent,
} from "@/components/ui/dialog";



const statusIcons = {
  Unknown: <AlertCircle className="h-4 w-4" />,
  Running: <CheckCircle2 className="h-4 w-4 text-green-500" />,
  Pending: <Clock className="h-4 w-4 text-yellow-500" />,
  Failed: <AlertCircle className="h-4 w-4 text-red-500" />,
  Succeeded: <CheckCircle2 className="h-4 w-4 text-blue-500" />,
};

const statusColors = {
  Unknown: "text-muted-foreground",
  Running: "bg-green-500/10 text-green-500 border-green-500/30",
  Pending: "bg-yellow-500/10 text-yellow-500 border-yellow-500/30",
  Failed: "bg-red-500/10 text-red-500 border-red-500/30",
  Succeeded: "bg-blue-500/10 text-blue-500 border-blue-500/30",
};

export default function Kubernetes() {
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedNamespace, setSelectedNamespace] = useState("all");
  const podQuery = trpc.kubernetes.listPods.useQuery({ namespace: "all" });
  const deploymentQuery = trpc.kubernetes.listDeployments.useQuery({ namespace: "all" });
  const serviceQuery = trpc.kubernetes.listServices.useQuery({ namespace: "all" });
  const nodeQuery = trpc.kubernetes.listNodes.useQuery();
  const queries = [podQuery, deploymentQuery, serviceQuery, nodeQuery];
  const isRefreshing = queries.some(q => q.isFetching);
  const pods = podQuery.data ?? [];
  const deployments = deploymentQuery.data ?? [];
  const services = serviceQuery.data ?? [];
  const namespaces = ["all", ...Array.from(new Set([...pods, ...deployments, ...services].map(r => r.namespace))).sort()];
  const [showWizard, setShowWizard] = useState(false);

  const filteredPods = pods.filter(
    (pod) =>
      (selectedNamespace === "all" || pod.namespace === selectedNamespace) &&
      pod.name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const filteredDeployments = deployments.filter(
    (d) =>
      (selectedNamespace === "all" || d.namespace === selectedNamespace) &&
      d.name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const filteredServices = services.filter(
    (s) =>
      (selectedNamespace === "all" || s.namespace === selectedNamespace) &&
      s.name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const handleRefresh = async () => {
    const results = await Promise.all(queries.map(q => q.refetch()));
    if (results.every(r => r.isSuccess)) toast.success("Kubernetes resources refreshed");
    else toast.error("Some Kubernetes resources could not be refreshed");
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Kubernetes Cluster</h1>
          <p className="text-muted-foreground">
            Read-only inventory · generated YAML is not applied
          </p>
        </div>
        <div className="flex items-center gap-2">


          <Button variant="outline" size="sm" onClick={handleRefresh} disabled={isRefreshing}>
            <RefreshCw className={`h-4 w-4 mr-2 ${isRefreshing ? "animate-spin" : ""}`} />
            Refresh
          </Button>
          <Button size="sm" onClick={() => setShowWizard(true)}>
            <Plus className="h-4 w-4 mr-2" />
            New Deployment
          </Button>
        </div>
      </div>

      {queries.some(q => q.isError) && (
        <p role="alert">Kubernetes API unavailable for some resources. Values may be stale.</p>
      )}
      <div className="grid gap-4 md:grid-cols-4">
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center gap-4">
              <div className="p-3 rounded-lg bg-green-500/10">
                <Box className="h-6 w-6 text-green-500" />
              </div>
              <div>
                <p className="text-2xl font-bold">
                  {podQuery.data?.filter(p => p.status === "Running").length ?? "—"}
                </p>
                <p className="text-sm text-muted-foreground">Running Pods</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center gap-4">
              <div className="p-3 rounded-lg bg-blue-500/10">
                <Server className="h-6 w-6 text-blue-500" />
              </div>
              <div>
                <p className="text-2xl font-bold">{deploymentQuery.data?.length ?? "—"}</p>
                <p className="text-sm text-muted-foreground">Deployments</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center gap-4">
              <div className="p-3 rounded-lg bg-purple-500/10">
                <Network className="h-6 w-6 text-purple-500" />
              </div>
              <div>
                <p className="text-2xl font-bold">{serviceQuery.data?.length ?? "—"}</p>
                <p className="text-sm text-muted-foreground">Services</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center gap-4">
              <div className="p-3 rounded-lg bg-yellow-500/10">
                <Activity className="h-6 w-6 text-yellow-500" />
              </div>
              <div>
                <p className="text-2xl font-bold">{nodeQuery.data?.length ?? "—"}</p>
                <p className="text-sm text-muted-foreground">Nodes</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="flex items-center gap-4">
        <div className="relative flex-1 max-w-sm">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Search resources..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-9"
          />
        </div>
        <Select value={selectedNamespace} onValueChange={setSelectedNamespace}>
          <SelectTrigger className="w-[180px]">
            <SelectValue placeholder="Namespace" />
          </SelectTrigger>
          <SelectContent>
            {namespaces.map((ns) => (
              <SelectItem key={ns} value={ns}>
                {ns === "all" ? "All Namespaces" : ns}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <Tabs defaultValue="pods" className="space-y-4">
        <TabsList>
          <TabsTrigger value="pods">Pods</TabsTrigger>
          <TabsTrigger value="deployments">Deployments</TabsTrigger>
          <TabsTrigger value="services">Services</TabsTrigger>
          <TabsTrigger value="configmaps">ConfigMaps</TabsTrigger>
        </TabsList>

        <TabsContent value="pods" className="space-y-4">
          <Card>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Name</TableHead>
                  <TableHead>Namespace</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Ready</TableHead>
                  <TableHead>Restarts</TableHead>
                  <TableHead>Age</TableHead>
                  <TableHead>Node</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredPods.map((pod) => (
                  <TableRow key={`${pod.namespace}/${pod.name}`}>
                    <TableCell>
                      <div className="flex items-center gap-2">
                        <Box className="h-4 w-4 text-muted-foreground" />
                        <span className="font-medium font-mono text-sm">{pod.name}</span>
                      </div>
                    </TableCell>
                    <TableCell>
                      <Badge variant="secondary">{pod.namespace}</Badge>
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-2">
                        {statusIcons[pod.status]}
                        <Badge variant="outline" className={statusColors[pod.status]}>
                          {pod.status}
                        </Badge>
                      </div>
                    </TableCell>
                    <TableCell>{pod.ready}</TableCell>
                    <TableCell>{pod.restarts}</TableCell>
                    <TableCell>{pod.age}</TableCell>
                    <TableCell className="text-muted-foreground">{pod.node}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </Card>
        </TabsContent>

        <TabsContent value="deployments" className="space-y-4">
          <Card>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Name</TableHead>
                  <TableHead>Namespace</TableHead>
                  <TableHead>Ready</TableHead>
                  <TableHead>Up-to-date</TableHead>
                  <TableHead>Available</TableHead>
                  <TableHead>Age</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredDeployments.map((deployment) => (
                  <TableRow key={`${deployment.namespace}/${deployment.name}`}>
                    <TableCell>
                      <div className="flex items-center gap-2">
                        <Server className="h-4 w-4 text-muted-foreground" />
                        <span className="font-medium">{deployment.name}</span>
                      </div>
                    </TableCell>
                    <TableCell>
                      <Badge variant="secondary">{deployment.namespace}</Badge>
                    </TableCell>
                    <TableCell>{deployment.ready}</TableCell>
                    <TableCell>{deployment.upToDate}</TableCell>
                    <TableCell>{deployment.available}</TableCell>
                    <TableCell>{deployment.age}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </Card>
        </TabsContent>

        <TabsContent value="services" className="space-y-4">
          <Card>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Name</TableHead>
                  <TableHead>Namespace</TableHead>
                  <TableHead>Type</TableHead>
                  <TableHead>Cluster IP</TableHead>
                  <TableHead>External IP</TableHead>
                  <TableHead>Ports</TableHead>
                  <TableHead>Age</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredServices.map((service) => (
                  <TableRow key={`${service.namespace}/${service.name}`}>
                    <TableCell>
                      <div className="flex items-center gap-2">
                        <Network className="h-4 w-4 text-muted-foreground" />
                        <span className="font-medium">{service.name}</span>
                      </div>
                    </TableCell>
                    <TableCell>
                      <Badge variant="secondary">{service.namespace}</Badge>
                    </TableCell>
                    <TableCell>
                      <Badge variant="outline">{service.type}</Badge>
                    </TableCell>
                    <TableCell className="font-mono text-sm">{service.clusterIP}</TableCell>
                    <TableCell className="font-mono text-sm">{service.externalIP}</TableCell>
                    <TableCell className="text-sm">{service.ports}</TableCell>
                    <TableCell>{service.age}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </Card>
        </TabsContent>

        <TabsContent value="configmaps" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>ConfigMaps</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-muted-foreground">ConfigMap management coming soon...</p>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {/* Deployment Wizard Dialog */}
      <Dialog open={showWizard} onOpenChange={setShowWizard}>
        <DialogContent className="max-w-4xl h-[85vh] p-0">
          <DeploymentWizard
            onComplete={(config, yaml) => {
              toast.success("Deployment configuration created! Copy the YAML to apply it.");
              setShowWizard(false);
            }}
            onCancel={() => setShowWizard(false)}
          />
        </DialogContent>
      </Dialog>
    </div>
  );
}
