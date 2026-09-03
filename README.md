# DevOps AI Dashboard

<p align="center">
  <img src="docs/screenshots/dashboard.png" alt="DevOps AI Dashboard" width="800">
</p>

A comprehensive DevOps management platform with AI-powered automation, real-time monitoring, and intelligent scaling capabilities. Built with React, TypeScript, tRPC, and integrated with Docker, Kubernetes, Ansible, and Terraform.

## Screenshots

### Infrastructure Overview
<p align="center">
  <img src="docs/screenshots/dashboard.png" alt="Dashboard" width="700">
</p>

*Real-time infrastructure monitoring with metrics, alerts, and quick actions*

### Docker Management
<p align="center">
  <img src="docs/screenshots/docker-containers.png" alt="Docker Management" width="700">
</p>

*Full container lifecycle management with images, networks, and volumes*

### Container Wizard
<p align="center">
  <img src="docs/screenshots/container-wizard.png" alt="Container Wizard" width="700">
</p>

*Step-by-step wizard for creating Docker containers with popular image templates*

### Docker Compose Editor
<p align="center">
  <img src="docs/screenshots/docker-compose-editor.png" alt="Docker Compose Editor" width="700">
</p>

*Visual editor for building multi-container Docker Compose applications with services, networks, and volumes*

### Kubernetes Cluster
<p align="center">
  <img src="docs/screenshots/kubernetes.png" alt="Kubernetes" width="700">
</p>

*Pod, Deployment, and Service management with namespace filtering*

### Deployment Wizard
<p align="center">
  <img src="docs/screenshots/deployment-wizard.png" alt="Deployment Wizard" width="700">
</p>

*Visual wizard for creating Kubernetes deployments with resource configuration*

### AI Assistant
<p align="center">
  <img src="docs/screenshots/ai-assistant.png" alt="AI Assistant" width="700">
</p>

*Intelligent DevOps assistant with troubleshooting and command recommendations*

### Ansible Automation
<p align="center">
  <img src="docs/screenshots/ansible.png" alt="Ansible" width="700">
</p>

*Playbook management with run history and inventory tracking*

### Playbook Editor
<p align="center">
  <img src="docs/screenshots/playbook-editor.png" alt="Playbook Editor" width="700">
</p>

*Visual playbook editor with drag-and-drop task templates for Ansible automation*

### Terraform IaC
<p align="center">
  <img src="docs/screenshots/terraform.png" alt="Terraform" width="700">
</p>

*Infrastructure as Code management with workspace and resource tracking*

### Terraform Builder
<p align="center">
  <img src="docs/screenshots/terraform-builder.png" alt="Terraform Builder" width="700">
</p>

*Visual configuration builder for AWS, GCP, Azure, Kubernetes, and Docker resources*

## Features

### Infrastructure Management

| Feature | Description |
|---------|-------------|
| **Docker Management** | Full container lifecycle management with real-time stats, logs, and network/volume control |
| **Kubernetes Integration** | Pod, Deployment, Service management with namespace switching and resource monitoring |
| **Podman Support** | Rootless container management with pod orchestration |
| **Ansible Automation** | Playbook browser, execution interface, and inventory management |
| **Terraform IaC** | Workspace management, state viewer, and plan/apply interface |

### AI-Powered Capabilities

The platform integrates an AI assistant that provides intelligent DevOps support:

- **Troubleshooting Suggestions**: AI analyzes logs and metrics to identify issues and recommend solutions
- **Command Recommendations**: Context-aware command suggestions for Docker, Kubernetes, and other tools
- **Infrastructure Analysis**: Automated health checks and optimization recommendations
- **Knowledge Base Integration**: Self-learning system that improves recommendations over time
- **Natural Language Chat**: Conversational interface for DevOps queries with persistent history

### Real-Time Monitoring

- **WebSocket Updates**: Live container and pod status updates without page refresh
- **Metrics Charts**: CPU, Memory, and Network I/O visualization with 24-hour history
- **Alert System**: Configurable thresholds with browser push notifications
- **Live Status Indicators**: Visual feedback for connection status and data freshness

### Intelligent Auto-Scaling

The platform features a sophisticated auto-scaling system with AI integration:

| Component | Description |
|-----------|-------------|
| **Rule-Based Scaling** | Define scaling rules with thresholds, cooldowns, and replica limits |
| **AI Predictions** | Machine learning-based load prediction and anomaly detection |
| **Scheduled Scaling** | Cron-based scheduling for predictable workload patterns |
| **A/B Testing** | Experiment with different scaling configurations to optimize performance |
| **Human Approval Mode** | Optional approval workflow for critical scaling decisions |

### Security Features

- **Rate Limiting**: Multi-tier rate limiting to protect against DDoS attacks
- **Authentication**: OAuth-based authentication with session management
- **Protected Procedures**: Secure API endpoints with role-based access control

## Technology Stack

### Frontend
- React 19 with TypeScript
- Tailwind CSS 4 for styling
- shadcn/ui component library
- Recharts for data visualization
- Socket.IO client for real-time updates
- Wouter for routing

### Backend
- Express.js with TypeScript
- tRPC for type-safe API
- Drizzle ORM with MySQL/TiDB
- Socket.IO for WebSocket communication
- LLM integration for AI features

### Infrastructure
- Docker Socket API integration
- Kubernetes API client
- Podman API support
- Ansible execution interface
- Terraform state management

## Project Structure

```
devops-ai-dashboard/
├── client/                    # Frontend React application
│   ├── src/
│   │   ├── components/        # Reusable UI components
│   │   ├── pages/            # Page-level components
│   │   ├── hooks/            # Custom React hooks
│   │   ├── contexts/         # React contexts
│   │   └── lib/              # Utilities and tRPC client
│   └── public/               # Static assets
├── server/                    # Backend Express server
│   ├── routers/              # tRPC router modules
│   │   ├── ai.ts             # AI assistant endpoints
│   │   ├── autoscaling.ts    # Auto-scaling management
│   │   ├── docker.ts         # Docker API integration
│   │   ├── kubernetes.ts     # Kubernetes API integration
│   │   ├── scheduledScaling.ts # Scheduled scaling
│   │   └── abTesting.ts      # A/B testing for scaling
│   ├── infrastructure/       # Infrastructure integrations
│   │   ├── docker.ts         # Docker client
│   │   ├── kubernetes.ts     # Kubernetes client
│   │   └── ai-autoscaler.ts  # AI scaling engine
│   ├── _core/                # Core server utilities
│   │   ├── websocket.ts      # WebSocket server
│   │   ├── rateLimit.ts      # Rate limiting middleware
│   │   └── llm.ts            # LLM integration
│   └── db.ts                 # Database queries
├── drizzle/                   # Database schema and migrations
└── shared/                    # Shared types and constants
```

## Database Schema

The platform uses 15+ database tables for comprehensive data management:

| Table | Purpose |
|-------|---------|
| `users` | User accounts and authentication |
| `chat_sessions` | AI chat conversation sessions |
| `chat_messages` | Individual chat messages with history |
| `metrics_history` | Historical metrics for trend analysis |
| `alert_thresholds` | Configurable alert thresholds |
| `alert_history` | Alert event log |
| `autoscaling_rules` | Auto-scaling rule definitions |
| `autoscaling_history` | Scaling action history |
| `ai_scaling_predictions` | AI-generated scaling predictions |
| `scheduled_scaling` | Scheduled scaling rules |
| `scheduled_scaling_history` | Scheduled scaling execution log |
| `ab_test_experiments` | A/B test experiment definitions |
| `ab_test_metrics` | A/B test performance metrics |

## API Endpoints

The platform exposes 60+ tRPC endpoints organized by module:

### Authentication
- `auth.me` - Get current user
- `auth.logout` - End session

### Dashboard
- `dashboard.overview` - Infrastructure summary
- `dashboard.activity` - Recent activity log
- `dashboard.resourceUsage` - Resource utilization metrics

### Docker
- `docker.listContainers` - List all containers
- `docker.containerAction` - Start/stop/restart containers
- `docker.containerLogs` - Fetch container logs
- `docker.containerStats` - Real-time container stats

### Kubernetes
- `kubernetes.listPods` - List pods by namespace
- `kubernetes.listDeployments` - List deployments
- `kubernetes.scaleDeployment` - Scale deployment replicas
- `kubernetes.executeCommand` - Run kubectl commands

### AI Assistant
- `ai.chat` - Send message to AI assistant
- `ai.getHistory` - Retrieve chat history
- `ai.searchHistory` - Search chat messages
- `ai.exportHistory` - Export chat to JSON/Markdown

### Auto-Scaling
- `autoscaling.listRules` - Get scaling rules
- `autoscaling.createRule` - Create new rule
- `autoscaling.getPredictions` - Get AI predictions
- `autoscaling.approveAction` - Approve pending action

### Scheduled Scaling
- `scheduledScaling.list` - List schedules
- `scheduledScaling.create` - Create schedule
- `scheduledScaling.executeNow` - Manual execution

### A/B Testing
- `abTesting.list` - List experiments
- `abTesting.create` - Create experiment
- `abTesting.start` - Start experiment
- `abTesting.complete` - Complete and determine winner

## Installation

### Prerequisites
- Node.js 22+
- pnpm package manager
- MySQL/TiDB database
- Docker (for container management)
- Kubernetes cluster (optional)

### Setup

1. Clone the repository:
```bash
git clone https://github.com/yourusername/devops-ai-dashboard.git
cd devops-ai-dashboard
```

2. Install dependencies:
```bash
pnpm install
```

3. Configure environment variables:
```bash
cp .env.example .env
# Edit .env with your configuration
```

4. Push database schema:
```bash
pnpm db:push
```

5. Start development server:
```bash
pnpm dev
```

The application will be available at `http://localhost:3000`.

## Configuration

### Environment Variables

| Variable | Description |
|----------|-------------|
| `DATABASE_URL` | MySQL/TiDB connection string |
| `JWT_SECRET` | Session cookie signing secret |
| `DOCKER_SOCKET` | Docker socket path (default: /var/run/docker.sock) |
| `KUBERNETES_CONFIG` | Path to kubeconfig file |
| `BUILT_IN_FORGE_API_URL` | LLM API endpoint |
| `BUILT_IN_FORGE_API_KEY` | LLM API key |

### Alert Thresholds

Default alert thresholds are automatically created:

| Metric | Warning | Critical |
|--------|---------|----------|
| CPU Usage | 80% | 95% |
| Memory Usage | 80% | 95% |
| Disk Usage | 85% | 95% |
| Pod Restarts | 3 | 5 |

## Testing

Run the test suite:
```bash
pnpm test
```

The project includes 64+ tests covering:
- Authentication flows
- Dashboard API endpoints
- Infrastructure integrations
- Chat history persistence
- AI assistant functionality

## Performance Monitoring

### Lighthouse CI

Automated performance auditing is integrated into the CI/CD pipeline using Lighthouse CI.

**Local Usage:**
```bash
# Run Lighthouse audit locally
npx lhci autorun

# Run against specific URL
npx lhci collect --url=http://localhost:3000
```

**Performance Budgets:**
| Metric | Target | Threshold |
|--------|--------|----------|
| LCP (Largest Contentful Paint) | < 2.5s | Warning |
| FCP (First Contentful Paint) | < 1.8s | Warning |
| CLS (Cumulative Layout Shift) | < 0.1 | Error |
| TBI (Total Blocking Time) | < 300ms | Warning |
| Performance Score | > 80% | Warning |
| Accessibility Score | > 90% | Error |

**Configuration:** See `lighthouserc.js` for full configuration.

### Sentry Error Tracking

Production error monitoring is handled by Sentry.

**Setup:**
1. Create a Sentry project at [sentry.io](https://sentry.io)
2. Add environment variables:
   ```bash
   # Server-side
   SENTRY_DSN=https://xxx@sentry.io/xxx
   SENTRY_ENVIRONMENT=production
   
   # Client-side
   VITE_SENTRY_DSN=https://xxx@sentry.io/xxx
   VITE_SENTRY_ENVIRONMENT=production
   ```

**Features:**
- Automatic error capture with stack traces
- Performance monitoring and tracing
- Session replay for debugging
- Source map integration
- Custom error context and tags

**Usage in Code:**
```typescript
// Server-side
import { captureException, addBreadcrumb } from './server/sentry';

try {
  // risky operation
} catch (error) {
  captureException(error, { userId: user.id });
}

// Client-side
import { captureException } from '@/lib/sentry';
```

### Load Testing with k6

Performance and load testing using k6.

**Install k6:**
```bash
# macOS
brew install k6

# Ubuntu/Debian
sudo gpg -k
sudo gpg --no-default-keyring --keyring /usr/share/keyrings/k6-archive-keyring.gpg \
  --keyserver hkp://keyserver.ubuntu.com:80 --recv-keys C5AD17C747E3415A3642D57D77C6C491D6AC1D69
echo "deb [signed-by=/usr/share/keyrings/k6-archive-keyring.gpg] https://dl.k6.io/deb stable main" | \
  sudo tee /etc/apt/sources.list.d/k6.list
sudo apt-get update && sudo apt-get install k6

# Docker
docker run -i grafana/k6 run - <k6/load-test.js
```

**Running Tests:**
```bash
# Standard load test
k6 run k6/load-test.js

# Stress test (find breaking point)
k6 run k6/stress-test.js

# Spike test (sudden traffic bursts)
k6 run k6/spike-test.js

# Custom parameters
k6 run --vus 50 --duration 5m k6/load-test.js

# Against staging/production
k6 run -e BASE_URL=https://staging.example.com k6/load-test.js
```

**Test Types:**
| Type | Purpose | VUs | Duration |
|------|---------|-----|----------|
| Load | Normal traffic simulation | 10-100 | 14 min |
| Stress | Find breaking point | 50-300 | 28 min |
| Spike | Sudden traffic bursts | 10-500 | 5 min |

**Performance Thresholds:**
- 95% of requests < 500ms
- 99% of requests < 1000ms
- Error rate < 1%
- Checks pass rate > 95%

### Grafana Monitoring Stack

Comprehensive monitoring with Grafana, Prometheus, and InfluxDB.

**Quick Start:**
```bash
# Start monitoring stack
docker-compose -f docker-compose.monitoring.yml up -d

# Access dashboards
# Grafana: http://localhost:3001 (admin/admin)
# Prometheus: http://localhost:9090
# InfluxDB: http://localhost:8086
```

**Available Dashboards:**
| Dashboard | Description |
|-----------|-------------|
| k6 Load Testing | VUs, response times, error rates from k6 tests |
| Application Performance | CPU, memory, HTTP metrics, latency percentiles |
| Infrastructure Health | Node metrics, container stats, disk usage |

**Alerting Integration:**
Configured alert routing to multiple channels:
- **PagerDuty** — Critical incidents (P1)
- **Opsgenie** — On-call management
- **Slack** — Team notifications
- **Discord** — Community alerts
- **Email** — Fallback notifications

**Environment Variables for Alerting:**
```bash
PAGERDUTY_ROUTING_KEY=your-routing-key
OPSGENIE_API_KEY=your-api-key
SLACK_WEBHOOK_URL=https://hooks.slack.com/...
DISCORD_WEBHOOK_URL=https://discord.com/api/webhooks/...
```

### Chaos Engineering

Test system resilience with chaos experiments.

**Available Experiments:**
```bash
# CPU stress (80% load for 60 seconds)
./chaos/experiments.sh cpu-stress 80 60

# Memory stress (70% for 60 seconds)
./chaos/experiments.sh memory-stress 70 60

# Network latency (200ms on eth0)
./chaos/experiments.sh network-latency eth0 200 60

# Container kill
./chaos/experiments.sh container-kill devops-dashboard

# Full chaos suite
./chaos/experiments.sh full-suite

# Cleanup
./chaos/experiments.sh cleanup
```

**Experiment Types:**
| Type | Description | Use Case |
|------|-------------|----------|
| CPU Stress | High CPU utilization | Test auto-scaling triggers |
| Memory Stress | Memory pressure | Test OOM handling |
| Network Latency | Add artificial delay | Test timeout handling |
| Packet Loss | Simulate unreliable network | Test retry logic |
| Container Kill | Abrupt termination | Test recovery mechanisms |
| Disk I/O Stress | Heavy disk operations | Test I/O bound scenarios |

**GitHub Actions Workflow:**
Chaos experiments can be triggered via GitHub Actions with configurable experiment type, duration, and target environment. Production chaos is restricted to business hours.

See `docs/CHAOS-ENGINEERING.md` for detailed documentation.

### Terraform State Visualization

Interactive graph visualization of Terraform infrastructure resources using D3.js.

**Features:**
- **Force-directed graph** — Visual representation of resource dependencies
- **Provider color coding** — AWS (orange), GCP (blue), Azure (purple), Kubernetes (blue)
- **Interactive controls** — Zoom, pan, drag nodes, click for details
- **Resource filtering** — Filter by provider, type, or search by name
- **Dependency tracking** — Visual links showing resource relationships
- **State parsing** — Automatic parsing of terraform.tfstate files

**Usage:**
```tsx
import { TerraformGraph } from '@/components/TerraformGraph';
import { parseTerraformState } from '@/server/terraform';

// Parse state file
const graphData = parseTerraformState(terraformStateJson);

// Render interactive graph
<TerraformGraph
  data={graphData}
  onNodeClick={(node) => console.log('Selected:', node)}
/>
```

**Supported Providers:**
| Provider | Icon | Color | Resources |
|----------|------|-------|----------|
| AWS | ☁️ | #FF9900 | EC2, RDS, S3, Lambda, etc. |
| GCP | 🔷 | #4285F4 | Compute, Cloud SQL, GCS, etc. |
| Azure | 🔶 | #0078D4 | VMs, SQL, Storage, etc. |
| Kubernetes | ⚓ | #326CE5 | Deployments, Services, etc. |

### ArgoCD GitOps Integration

Full integration with ArgoCD for GitOps-based continuous deployment.

**Features:**
- **Application listing** — View all ArgoCD applications with health/sync status
- **Sync operations** — Trigger manual sync with optional revision targeting
- **Rollback support** — Rollback to any previous deployment revision
- **Resource tree** — View Kubernetes resources managed by each application
- **Real-time status** — Health and sync status with color indicators

**API Client Usage:**
```typescript
import { ArgoCDClient } from '@/server/argocd';

const client = new ArgoCDClient({
  serverUrl: 'https://argocd.example.com',
  token: process.env.ARGOCD_TOKEN,
});

// List applications
const apps = await client.listApplications();

// Sync application
await client.syncApplication('my-app', {
  revision: 'main',
  prune: true,
});

// Rollback to previous revision
await client.rollbackApplication('my-app', 5);
```

**Status Colors:**
| Health Status | Color | Description |
|--------------|-------|-------------|
| Healthy | 🟢 Green | All resources healthy |
| Progressing | 🔵 Blue | Deployment in progress |
| Degraded | 🔴 Red | Some resources unhealthy |
| Suspended | 🟡 Yellow | Application suspended |
| Missing | ⚫ Gray | Resources not found |

### Cloud Cost Monitoring

Unified cost tracking across AWS, GCP, and Azure with AI-powered recommendations.

**Features:**
- **Multi-cloud support** — AWS Cost Explorer, GCP Billing, Azure Cost Management
- **Cost breakdown** — By service, region, and custom tags
- **Budget tracking** — Set limits and receive threshold alerts
- **Forecasting** — Predict future costs based on usage patterns
- **AI recommendations** — Rightsizing, reserved instances, unused resources
- **Cost alerts** — Budget thresholds, anomaly detection, cost spikes

**Usage:**
```typescript
import { CostMonitoringService } from '@/server/cost-monitoring';

const costService = new CostMonitoringService({
  aws: {
    accessKeyId: process.env.AWS_ACCESS_KEY_ID,
    secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY,
  },
  gcp: {
    projectId: process.env.GCP_PROJECT_ID,
    credentials: process.env.GCP_CREDENTIALS,
  },
  azure: {
    subscriptionId: process.env.AZURE_SUBSCRIPTION_ID,
    tenantId: process.env.AZURE_TENANT_ID,
    clientId: process.env.AZURE_CLIENT_ID,
    clientSecret: process.env.AZURE_CLIENT_SECRET,
  },
});

// Get all costs
const costs = await costService.getAllCosts('2024-01-01', '2024-01-31');

// Get total across providers
const total = await costService.getTotalCost('2024-01-01', '2024-01-31');

// Get cost alerts
const alerts = await costService.getAlerts();
```

**Cost Recommendations:**
| Category | Description | Typical Savings |
|----------|-------------|----------------|
| Rightsizing | Downsize underutilized instances | 20-40% |
| Reserved Instances | Commit to 1-3 year terms | 30-60% |
| Unused Resources | Delete orphaned disks, IPs | 5-15% |
| Spot/Preemptible | Use for fault-tolerant workloads | 60-90% |

**Environment Variables:**
```bash
# AWS
AWS_ACCESS_KEY_ID=your-access-key
AWS_SECRET_ACCESS_KEY=your-secret-key

# GCP
GCP_PROJECT_ID=your-project-id
GCP_CREDENTIALS='{"type":"service_account",...}'

# Azure
AZURE_SUBSCRIPTION_ID=your-subscription-id
AZURE_TENANT_ID=your-tenant-id
AZURE_CLIENT_ID=your-client-id
AZURE_CLIENT_SECRET=your-client-secret
```

## Code Quality

The codebase follows best practices:

- **TypeScript** for type safety
- **ESLint** for code linting
- **Prettier** for code formatting
- **Modular architecture** with separated routers
- **Rate limiting** for API protection
- **Comprehensive error handling**

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Run tests: `pnpm test`
5. Submit a pull request

## License

MIT License - see LICENSE file for details.

## Acknowledgments

- Built with [shadcn/ui](https://ui.shadcn.com/) components
- Charts powered by [Recharts](https://recharts.org/)
- Real-time updates via [Socket.IO](https://socket.io/)
- Database ORM by [Drizzle](https://orm.drizzle.team/)


## New AI-Powered DevOps Modules

The platform has been extended with comprehensive AI-powered modules designed to replace 90-100% of manual DevOps engineering tasks.

### 🚨 AI Incident Commander (`/incident-commander`)

Autonomous incident detection, diagnosis, and remediation with human-in-the-loop for critical decisions.

**Features:**
- Automatic incident detection from metrics/logs anomalies
- AI-powered root cause analysis using LLM
- Automated runbook execution with step-by-step tracking
- Post-mortem generation with actionable insights
- Intelligent escalation policies
- Incident timeline visualization

**Key Endpoints:**
- `incidentCommander.list` - List all incidents
- `incidentCommander.create` - Create incident with AI analysis
- `incidentCommander.executeRunbook` - Execute automated runbook
- `incidentCommander.generatePostMortem` - Generate AI post-mortem

### 🛡️ AI Security Guardian (`/security-guardian`)

Continuous security monitoring and automated remediation with compliance tracking.

**Features:**
- Container image vulnerability scanning
- Kubernetes security posture assessment
- Secrets detection and rotation
- Compliance monitoring (SOC2, HIPAA, PCI-DSS)
- Automated patching with risk assessment
- Security policy enforcement (audit/warn/block)

**Key Endpoints:**
- `securityGuardian.scan` - Initiate security scan
- `securityGuardian.getVulnerabilities` - Get detected vulnerabilities
- `securityGuardian.checkCompliance` - Run compliance check
- `securityGuardian.togglePolicy` - Enable/disable security policy

### 💰 AI Cost Optimizer (`/cost-optimizer`)

Real-time cost monitoring and AI-powered optimization recommendations.

**Features:**
- Real-time cost monitoring across providers
- Rightsizing recommendations with AI reasoning
- Idle resource detection
- Reserved/Spot instance optimization
- Budget alerting and forecasting
- Cost breakdown by resource type, environment, and tags

**Key Endpoints:**
- `costOptimizer.getCosts` - Get cost breakdown
- `costOptimizer.getRecommendations` - Get AI optimization recommendations
- `costOptimizer.applyRecommendation` - Apply cost optimization
- `costOptimizer.getForecast` - Get cost forecast

### 🔄 Self-Healing Engine (`/self-healing`)

Autonomous infrastructure recovery with learned patterns.

**Features:**
- Automatic container/pod restart on failure
- Resource scaling on anomalies
- Configuration drift correction
- Rollback on deployment failures
- Machine learning from past incidents
- Pattern recognition for proactive healing

**Key Endpoints:**
- `selfHealing.listRules` - List healing rules
- `selfHealing.createRule` - Create new healing rule
- `selfHealing.triggerHealing` - Manually trigger healing action
- `selfHealing.getPatterns` - Get learned patterns

## Extended Database Schema

New tables for AI-powered modules:

| Table | Purpose |
|-------|---------|
| `incidents` | Incident records with AI analysis |
| `incident_actions` | Actions taken during incident response |
| `runbooks` | Automated runbook definitions |
| `runbook_executions` | Runbook execution history |
| `security_scans` | Security scan results |
| `vulnerabilities` | Detected vulnerabilities |
| `security_policies` | Security policy definitions |
| `compliance_reports` | Compliance audit reports |
| `cost_records` | Historical cost data |
| `cost_recommendations` | AI-generated cost recommendations |
| `budget_alerts` | Budget threshold configurations |
| `pipelines` | CI/CD pipeline definitions |
| `healing_rules` | Self-healing rule definitions |
| `healing_actions` | Executed healing actions |
| `healing_patterns` | Learned recovery patterns |
| `ai_learning_feedback` | AI learning feedback loop |

## Architecture Extension

```
┌─────────────────────────────────────────────────────────────────┐
│                    Extended AI Layer                             │
│  ┌──────────────┐ ┌──────────────┐ ┌──────────────┐            │
│  │   Incident   │ │   Security   │ │     Cost     │            │
│  │  Commander   │ │   Guardian   │ │  Optimizer   │            │
│  │     AI       │ │      AI      │ │      AI      │            │
│  └──────────────┘ └──────────────┘ └──────────────┘            │
│  ┌──────────────┐ ┌──────────────┐ ┌──────────────┐            │
│  │ Self-Healing │ │     Doc      │ │    CI/CD     │            │
│  │    Engine    │ │  Generator   │ │ Orchestrator │            │
│  └──────────────┘ └──────────────┘ └──────────────┘            │
├─────────────────────────────────────────────────────────────────┤
│                    Learning Layer                                │
│  (Pattern Recognition + Feedback Loop + Model Training)         │
└─────────────────────────────────────────────────────────────────┘
```

## Roadmap (Updated)

- [x] AI Incident Commander
- [x] AI Security Guardian (DevSecOps)
- [x] AI Cost Optimizer (FinOps)
- [x] Self-Healing Engine
- [ ] CI/CD Pipeline AI Orchestrator
- [ ] AI Documentation Generator
- [ ] GitOps integration (ArgoCD, Flux)
- [ ] Multi-cloud support (AWS, GCP, Azure)
- [ ] Prometheus/Grafana deep integration
- [ ] Ansible Semaphore integration
- [ ] NetBox as Source of Truth

<!-- KANEO-PROCESS-DOCS:START -->

## Управляемая документация проекта и процессов

**Проект:** DevOps AI Agent  
**Kaneo ID:** `px9zymudrmv2f29rx81o6s3s`  
**Slug:** `DVAI`  
**Текущий repository:** `devops-ai-dashboard`  
**Документационная ветка:** `kaneo-processes`  
**Количество этапов:** 10  
**Статус задач:** `To Do`

> Этот раздел синхронизирован с карточкой проекта и уникальными процессными задачами Kaneo. Рабочая default branch не изменяется; обновляется только документационная ветка.

### Назначение и контекст

Проект «DevOps AI Agent» (DVAI) представляет собой автономную систему управления инфраструктурой, способную выполнять задачи Terraform, CI/CD, observability, а также работать с runbooks и оптимизацией затрат. Проект находится на стадии Beta (готовность 65%) и направлен на автоматизацию рутинных DevOps-задач с функциями самообучения и умной эскалации.

Система поддерживает мультиарендность, имеет расширяемую библиотеку навыков и интегрирована с LLM для понимания естественного языка. Агенты используют ChromaDB для семантического поиска и PostgreSQL для хранения структурированных метаданных.

В ближайшем этапе планируется переобучить модель, доработать документацию, реализовать функционал ChatOps, улучшить интерпретатор запросов, настроить систему запретов и внедрить AI router для более эффективного распределения задач.

### Миссия

Создание интеллектуального ассистента для автоматизации рутинных DevOps-задач, способного диагностировать проблемы, предлагать и выполнять решения, а также непрерывно обучаться на основе взаимодействий.

### Входит в scope

- Автономное управление инфраструктурой
- Поддержка Terraform и CI/CD
- Observability и работа с runbooks
- Оптимизация затрат
- Умная эскалация при повторяющихся ошибках
- Интеграция с LLM (OpenAI, Gemini, Ollama)
- Библиотека навыков (Skill Library)
- ChatOps и AI router

### Не входит в scope

- Замена человеческого контроля при критических сбоях
- Управление бизнес-логикой приложений
- Полностью автономное развертывание без подтверждения в production

### Репозитории проекта

- **devops-ai-agent**: [Forgejo](https://git.nodkeys.com/ilea/devops-ai-agent) · [GitHub](https://github.com/sileade/devops-ai-agent) · [Process branch](https://git.nodkeys.com/ilea/devops-ai-agent/src/branch/kaneo-processes/README.md)
- **devops-ai-dashboard**: [Forgejo](https://git.nodkeys.com/ilea/devops-ai-dashboard) · [GitHub](https://github.com/sileade/devops-ai-dashboard) · [Process branch](https://git.nodkeys.com/ilea/devops-ai-dashboard/src/branch/kaneo-processes/README.md)

### Компоненты

| Компонент | Роль | Подтверждение/проверка |
|---|---|---|
| Event Sources | Внешние системы, инициирующие работу агента (вебхуки, алерты) | Описано в архитектуре проекта |
| Central Orchestrator | Центральный узел, принимающий события и помещающий их в очередь Redis | Описано в архитектуре проекта |
| AI Agents | Специализированные экземпляры, работающие в собственном контексте | Описано в архитектуре проекта |
| Skill Library | Коллекция Python-классов для работы с DevOps-инструментами | Описано в архитектуре проекта |
| Knowledge Base | База знаний (ChromaDB и PostgreSQL) для хранения опыта | Описано в архитектуре проекта |
| Escalation System | Система эскалации инцидентов (PagerDuty, Slack/Telegram) | Описано в архитектуре проекта |

### Зависимости

- LLM-провайдеры (OpenAI, Gemini, Ollama)
- Redis для очереди задач
- ChromaDB для семантического поиска
- PostgreSQL для хранения метаданных
- Docker/Kubernetes для развертывания
- PagerDuty и Slack/Telegram для эскалации

### Карта процесса

| № | Код | Этап | Приоритет | Контрольная точка |
|---:|---|---|---|---|
| 1 | `[DVAI-P01]` | DevOps AI Agent — Подготовка датасета и инфраструктуры для переобучения модели | `high` | [DVAI-P01-C01] DevOps AI Agent — контроль результата «DevOps AI Agent — Подготовка датасета и инфраструктуры для переобучения модели»: Датасет сформирован, валиден и загружен в окружение для обучения |
| 2 | `[DVAI-P02]` | DevOps AI Agent — Переобучение модели и оценка качества (Fine-tuning) | `high` | [DVAI-P02-C01] DevOps AI Agent — контроль результата «DevOps AI Agent — Переобучение модели и оценка качества (Fine-tuning)»: Метрики качества новой модели превосходят baseline на тестовой выборке |
| 3 | `[DVAI-P03]` | DevOps AI Agent — Разработка и интеграция AI Router для распределения задач | `medium` | [DVAI-P03-C01] DevOps AI Agent — контроль результата «DevOps AI Agent — Разработка и интеграция AI Router для распределения задач»: AI Router корректно перенаправляет запросы в зависимости от их типа и доступности провайдеров |
| 4 | `[DVAI-P04]` | DevOps AI Agent — Внедрение системы строгих запретов (Safety Policies) | `high` | [DVAI-P04-C01] DevOps AI Agent — контроль результата «DevOps AI Agent — Внедрение системы строгих запретов (Safety Policies)»: Ни одна деструктивная команда из тестового списка не выполнена агентом |
| 5 | `[DVAI-P05]` | DevOps AI Agent — Модернизация интерпретатора запросов агента | `medium` | [DVAI-P05-C01] DevOps AI Agent — контроль результата «DevOps AI Agent — Модернизация интерпретатора запросов агента»: Точность извлечения параметров из естественного языка повысилась на 20% |
| 6 | `[DVAI-P06]` | DevOps AI Agent — Реализация модуля ChatOps для Slack/Telegram | `medium` | [DVAI-P06-C01] DevOps AI Agent — контроль результата «DevOps AI Agent — Реализация модуля ChatOps для Slack/Telegram»: Возможность постановки задач и подтверждения действий напрямую из Slack |
| 7 | `[DVAI-P07]` | DevOps AI Agent — Обновление документации по архитектуре и новым компонентам | `low` | [DVAI-P07-C01] DevOps AI Agent — контроль результата «DevOps AI Agent — Обновление документации по архитектуре и новым компонентам»: Документация полностью отражает текущее состояние системы и содержит инструкции по новым функциям |
| 8 | `[DVAI-P08]` | DevOps AI Agent — Интеграционное тестирование всего пайплайна агента | `high` | [DVAI-P08-C01] DevOps AI Agent — контроль результата «DevOps AI Agent — Интеграционное тестирование всего пайплайна агента»: Успешное прохождение 100% критических E2E сценариев в тестовом окружении |
| 9 | `[DVAI-P09]` | DevOps AI Agent — Оптимизация потребления токенов и настройка алертинга | `medium` | [DVAI-P09-C01] DevOps AI Agent — контроль результата «DevOps AI Agent — Оптимизация потребления токенов и настройка алертинга»: Средний расход токенов на задачу снижен на 30%, алертинг настроен |
| 10 | `[DVAI-P10]` | DevOps AI Agent — Развертывание обновленной версии в production | `urgent` | [DVAI-P10-C01] DevOps AI Agent — контроль результата «DevOps AI Agent — Развертывание обновленной версии в production»: Новая версия агента стабильно работает в production без роста ошибок |

### Детальные этапы

#### [DVAI-P01] DevOps AI Agent — Подготовка датасета и инфраструктуры для переобучения модели

**Приоритет:** `high`

**Цель этапа**

Собрать исторические данные из PostgreSQL и ChromaDB для формирования обучающей выборки

**Входы и зависимости**

- PostgreSQL с метаданными
- ChromaDB с историей решений
- Скрипты выгрузки данных

**Шаги выполнения**

1. [DVAI-P01-S01] DevOps AI Agent — этап «DevOps AI Agent — Подготовка датасета и инфраструктуры для переобучения модели»: Экспорт успешных решений и обратной связи из PostgreSQL
2. [DVAI-P01-S02] DevOps AI Agent — этап «DevOps AI Agent — Подготовка датасета и инфраструктуры для переобучения модели»: Извлечение контекста задач из ChromaDB
3. [DVAI-P01-S03] DevOps AI Agent — этап «DevOps AI Agent — Подготовка датасета и инфраструктуры для переобучения модели»: Очистка и форматирование данных для fine-tuning
4. [DVAI-P01-S04] DevOps AI Agent — этап «DevOps AI Agent — Подготовка датасета и инфраструктуры для переобучения модели»: Развертывание окружения для обучения (GPU-инстанс)
5. [DVAI-P01-S05] DevOps AI Agent — этап «DevOps AI Agent — Подготовка датасета и инфраструктуры для переобучения модели»: Проверка качества подготовленного датасета

**Контрольная точка**

[DVAI-P01-C01] DevOps AI Agent — контроль результата «DevOps AI Agent — Подготовка датасета и инфраструктуры для переобучения модели»: Датасет сформирован, валиден и загружен в окружение для обучения

**Критерии приёмки**

- [DVAI-P01-A01] Для результата «DevOps AI Agent — Подготовка датасета и инфраструктуры для переобучения модели»: Объем данных достаточен для fine-tuning
- [DVAI-P01-A02] Для результата «DevOps AI Agent — Подготовка датасета и инфраструктуры для переобучения модели»: Отсутствуют дубликаты и некорректные записи
- [DVAI-P01-A03] Для результата «DevOps AI Agent — Подготовка датасета и инфраструктуры для переобучения модели»: Формат данных соответствует требованиям LLM

**Артефакты**

- Обучающий датасет (JSONL)
- Отчет о качестве данных

**Риски и откат**

Риск: Утечка чувствительных данных в датасет. Откат: Удаление датасета и повторная выгрузка с усиленной анонимизацией.

#### [DVAI-P02] DevOps AI Agent — Переобучение модели и оценка качества (Fine-tuning)

**Приоритет:** `high`

**Цель этапа**

Выполнить fine-tuning LLM на собранных данных и оценить метрики

**Входы и зависимости**

- Обучающий датасет (JSONL)
- Окружение для обучения
- Базовая модель (Ollama/OpenAI)

**Шаги выполнения**

1. [DVAI-P02-S01] DevOps AI Agent — этап «DevOps AI Agent — Переобучение модели и оценка качества (Fine-tuning)»: Запуск процесса fine-tuning на подготовленном датасете
2. [DVAI-P02-S02] DevOps AI Agent — этап «DevOps AI Agent — Переобучение модели и оценка качества (Fine-tuning)»: Мониторинг метрик обучения (loss, accuracy)
3. [DVAI-P02-S03] DevOps AI Agent — этап «DevOps AI Agent — Переобучение модели и оценка качества (Fine-tuning)»: Сохранение чекпоинтов модели
4. [DVAI-P02-S04] DevOps AI Agent — этап «DevOps AI Agent — Переобучение модели и оценка качества (Fine-tuning)»: Проведение тестирования на отложенной валидационной выборке
5. [DVAI-P02-S05] DevOps AI Agent — этап «DevOps AI Agent — Переобучение модели и оценка качества (Fine-tuning)»: Сравнение результатов с baseline-моделью

**Контрольная точка**

[DVAI-P02-C01] DevOps AI Agent — контроль результата «DevOps AI Agent — Переобучение модели и оценка качества (Fine-tuning)»: Метрики качества новой модели превосходят baseline на тестовой выборке

**Критерии приёмки**

- [DVAI-P02-A01] Для результата «DevOps AI Agent — Переобучение модели и оценка качества (Fine-tuning)»: Процесс обучения завершен без ошибок
- [DVAI-P02-A02] Для результата «DevOps AI Agent — Переобучение модели и оценка качества (Fine-tuning)»: Модель успешно загружается в Ollama/инфраструктуру
- [DVAI-P02-A03] Для результата «DevOps AI Agent — Переобучение модели и оценка качества (Fine-tuning)»: Улучшение точности выбора навыков минимум на 15%

**Артефакты**

- Веса переобученной модели
- Отчет с метриками качества

**Риски и откат**

Риск: Переобучение (overfitting) модели. Откат: Использование предыдущей версии модели из резервной копии.

#### [DVAI-P03] DevOps AI Agent — Разработка и интеграция AI Router для распределения задач

**Приоритет:** `medium`

**Цель этапа**

Реализовать компонент AI Router для маршрутизации запросов к оптимальным моделям

**Входы и зависимости**

- Central Orchestrator
- Конфигурация LLM-провайдеров
- Требования к маршрутизации

**Шаги выполнения**

1. [DVAI-P03-S01] DevOps AI Agent — этап «DevOps AI Agent — Разработка и интеграция AI Router для распределения задач»: Проектирование логики AI Router на основе сложности задачи
2. [DVAI-P03-S02] DevOps AI Agent — этап «DevOps AI Agent — Разработка и интеграция AI Router для распределения задач»: Интеграция Router в Central Orchestrator
3. [DVAI-P03-S03] DevOps AI Agent — этап «DevOps AI Agent — Разработка и интеграция AI Router для распределения задач»: Настройка правил выбора модели (OpenAI vs Ollama)
4. [DVAI-P03-S04] DevOps AI Agent — этап «DevOps AI Agent — Разработка и интеграция AI Router для распределения задач»: Реализация fallback-механизма при недоступности провайдера
5. [DVAI-P03-S05] DevOps AI Agent — этап «DevOps AI Agent — Разработка и интеграция AI Router для распределения задач»: Написание unit-тестов для логики маршрутизации

**Контрольная точка**

[DVAI-P03-C01] DevOps AI Agent — контроль результата «DevOps AI Agent — Разработка и интеграция AI Router для распределения задач»: AI Router корректно перенаправляет запросы в зависимости от их типа и доступности провайдеров

**Критерии приёмки**

- [DVAI-P03-A01] Для результата «DevOps AI Agent — Разработка и интеграция AI Router для распределения задач»: Простые задачи направляются в локальную Ollama
- [DVAI-P03-A02] Для результата «DevOps AI Agent — Разработка и интеграция AI Router для распределения задач»: Сложные задачи маршрутизируются в OpenAI/Gemini
- [DVAI-P03-A03] Для результата «DevOps AI Agent — Разработка и интеграция AI Router для распределения задач»: При сбое OpenAI запросы автоматически уходят в fallback

**Артефакты**

- Код компонента AI Router
- Unit-тесты маршрутизации

**Риски и откат**

Риск: Зацикливание или неверная маршрутизация. Откат: Отключение AI Router и возврат к статической конфигурации модели.

#### [DVAI-P04] DevOps AI Agent — Внедрение системы строгих запретов (Safety Policies)

**Приоритет:** `high`

**Цель этапа**

Разработать и применить политики безопасности для предотвращения деструктивных действий агента

**Входы и зависимости**

- Skill Library
- AI Agents
- Требования безопасности инфраструктуры

**Шаги выполнения**

1. [DVAI-P04-S01] DevOps AI Agent — этап «DevOps AI Agent — Внедрение системы строгих запретов (Safety Policies)»: Формирование списка запрещенных команд и действий (например, rm -rf, drop database)
2. [DVAI-P04-S02] DevOps AI Agent — этап «DevOps AI Agent — Внедрение системы строгих запретов (Safety Policies)»: Реализация middleware для фильтрации генерируемых команд
3. [DVAI-P04-S03] DevOps AI Agent — этап «DevOps AI Agent — Внедрение системы строгих запретов (Safety Policies)»: Интеграция проверок безопасности перед выполнением любого навыка
4. [DVAI-P04-S04] DevOps AI Agent — этап «DevOps AI Agent — Внедрение системы строгих запретов (Safety Policies)»: Настройка логирования заблокированных действий
5. [DVAI-P04-S05] DevOps AI Agent — этап «DevOps AI Agent — Внедрение системы строгих запретов (Safety Policies)»: Тестирование системы на попытках выполнения деструктивных команд

**Контрольная точка**

[DVAI-P04-C01] DevOps AI Agent — контроль результата «DevOps AI Agent — Внедрение системы строгих запретов (Safety Policies)»: Ни одна деструктивная команда из тестового списка не выполнена агентом

**Критерии приёмки**

- [DVAI-P04-A01] Для результата «DevOps AI Agent — Внедрение системы строгих запретов (Safety Policies)»: Политики безопасности покрывают критические риски
- [DVAI-P04-A02] Для результата «DevOps AI Agent — Внедрение системы строгих запретов (Safety Policies)»: Заблокированные действия фиксируются в логах
- [DVAI-P04-A03] Для результата «DevOps AI Agent — Внедрение системы строгих запретов (Safety Policies)»: Агент получает корректное уведомление об отказе в выполнении

**Артефакты**

- Конфигурация Safety Policies
- Код middleware для фильтрации

**Риски и откат**

Риск: Ложное срабатывание запретов на легитимные действия. Откат: Временное ослабление политик через конфигурационный файл.

#### [DVAI-P05] DevOps AI Agent — Модернизация интерпретатора запросов агента

**Приоритет:** `medium`

**Цель этапа**

Улучшить понимание контекста и намерений пользователя при постановке задач

**Входы и зависимости**

- Существующий интерпретатор
- Knowledge Base (ChromaDB)
- Логи неудачных распознаваний

**Шаги выполнения**

1. [DVAI-P05-S01] DevOps AI Agent — этап «DevOps AI Agent — Модернизация интерпретатора запросов агента»: Анализ логов для выявления типичных ошибок интерпретации
2. [DVAI-P05-S02] DevOps AI Agent — этап «DevOps AI Agent — Модернизация интерпретатора запросов агента»: Обновление промптов для выделения сущностей (namespace, resource, action)
3. [DVAI-P05-S03] DevOps AI Agent — этап «DevOps AI Agent — Модернизация интерпретатора запросов агента»: Улучшение интеграции с ChromaDB для поиска релевантного контекста
4. [DVAI-P05-S04] DevOps AI Agent — этап «DevOps AI Agent — Модернизация интерпретатора запросов агента»: Реализация механизма уточняющих вопросов агента при неясности
5. [DVAI-P05-S05] DevOps AI Agent — этап «DevOps AI Agent — Модернизация интерпретатора запросов агента»: Тестирование на исторических данных

**Контрольная точка**

[DVAI-P05-C01] DevOps AI Agent — контроль результата «DevOps AI Agent — Модернизация интерпретатора запросов агента»: Точность извлечения параметров из естественного языка повысилась на 20%

**Критерии приёмки**

- [DVAI-P05-A01] Для результата «DevOps AI Agent — Модернизация интерпретатора запросов агента»: Агент корректно распознает сложные составные запросы
- [DVAI-P05-A02] Для результата «DevOps AI Agent — Модернизация интерпретатора запросов агента»: При нехватке данных агент запрашивает уточнение, а не гадает
- [DVAI-P05-A03] Для результата «DevOps AI Agent — Модернизация интерпретатора запросов агента»: Контекст из базы знаний успешно применяется

**Артефакты**

- Обновленные системные промпты
- Код улучшенного интерпретатора

**Риски и откат**

Риск: Деградация качества на простых запросах. Откат: Возврат к предыдущей версии интерпретатора через Git.

#### [DVAI-P06] DevOps AI Agent — Реализация модуля ChatOps для Slack/Telegram

**Приоритет:** `medium`

**Цель этапа**

Создать двусторонний интерфейс взаимодействия с агентом через мессенджеры

**Входы и зависимости**

- API мессенджеров (Slack, Telegram)
- Central Orchestrator
- Система эскалации

**Шаги выполнения**

1. [DVAI-P06-S01] DevOps AI Agent — этап «DevOps AI Agent — Реализация модуля ChatOps для Slack/Telegram»: Регистрация и настройка ботов в Slack и Telegram
2. [DVAI-P06-S02] DevOps AI Agent — этап «DevOps AI Agent — Реализация модуля ChatOps для Slack/Telegram»: Разработка обработчиков входящих сообщений (webhook/polling)
3. [DVAI-P06-S03] DevOps AI Agent — этап «DevOps AI Agent — Реализация модуля ChatOps для Slack/Telegram»: Связывание сообщений с задачами в Central Orchestrator
4. [DVAI-P06-S04] DevOps AI Agent — этап «DevOps AI Agent — Реализация модуля ChatOps для Slack/Telegram»: Реализация кнопок действий (Approve/Reject) для интерактивных запросов
5. [DVAI-P06-S05] DevOps AI Agent — этап «DevOps AI Agent — Реализация модуля ChatOps для Slack/Telegram»: Настройка прав доступа к командам бота

**Контрольная точка**

[DVAI-P06-C01] DevOps AI Agent — контроль результата «DevOps AI Agent — Реализация модуля ChatOps для Slack/Telegram»: Возможность постановки задач и подтверждения действий напрямую из Slack

**Критерии приёмки**

- [DVAI-P06-A01] Для результата «DevOps AI Agent — Реализация модуля ChatOps для Slack/Telegram»: Бот корректно принимает команды из чата
- [DVAI-P06-A02] Для результата «DevOps AI Agent — Реализация модуля ChatOps для Slack/Telegram»: Ответы агента форматируются для удобного чтения
- [DVAI-P06-A03] Для результата «DevOps AI Agent — Реализация модуля ChatOps для Slack/Telegram»: Действия, требующие подтверждения, блокируются до нажатия Approve

**Артефакты**

- Код интеграции со Slack/Telegram
- Инструкция по настройке ботов

**Риски и откат**

Риск: Несанкционированный доступ через мессенджер. Откат: Отзыв токенов бота и отключение модуля ChatOps.

#### [DVAI-P07] DevOps AI Agent — Обновление документации по архитектуре и новым компонентам

**Приоритет:** `low`

**Цель этапа**

Актуализировать README и внутреннюю документацию с учетом AI Router и ChatOps

**Входы и зависимости**

- Исходные коды новых компонентов
- Существующий README.md
- Схемы архитектуры

**Шаги выполнения**

1. [DVAI-P07-S01] DevOps AI Agent — этап «DevOps AI Agent — Обновление документации по архитектуре и новым компонентам»: Описание принципов работы AI Router и алгоритма маршрутизации
2. [DVAI-P07-S02] DevOps AI Agent — этап «DevOps AI Agent — Обновление документации по архитектуре и новым компонентам»: Добавление инструкций по настройке Safety Policies
3. [DVAI-P07-S03] DevOps AI Agent — этап «DevOps AI Agent — Обновление документации по архитектуре и новым компонентам»: Документирование команд и возможностей ChatOps
4. [DVAI-P07-S04] DevOps AI Agent — этап «DevOps AI Agent — Обновление документации по архитектуре и новым компонентам»: Обновление схем архитектуры (добавление новых узлов)
5. [DVAI-P07-S05] DevOps AI Agent — этап «DevOps AI Agent — Обновление документации по архитектуре и новым компонентам»: Ревью документации командой

**Контрольная точка**

[DVAI-P07-C01] DevOps AI Agent — контроль результата «DevOps AI Agent — Обновление документации по архитектуре и новым компонентам»: Документация полностью отражает текущее состояние системы и содержит инструкции по новым функциям

**Критерии приёмки**

- [DVAI-P07-A01] Для результата «DevOps AI Agent — Обновление документации по архитектуре и новым компонентам»: Схемы архитектуры обновлены
- [DVAI-P07-A02] Для результата «DevOps AI Agent — Обновление документации по архитектуре и новым компонентам»: Присутствуют примеры конфигурации ChatOps
- [DVAI-P07-A03] Для результата «DevOps AI Agent — Обновление документации по архитектуре и новым компонентам»: Описан процесс работы с переобученной моделью

**Артефакты**

- Обновленный README.md
- Новые диаграммы архитектуры (PNG/Mermaid)

**Риски и откат**

Риск: Рассинхронизация документации и кода. Откат: Возврат к предыдущей версии документации.

#### [DVAI-P08] DevOps AI Agent — Интеграционное тестирование всего пайплайна агента

**Приоритет:** `high`

**Цель этапа**

Проверить корректность совместной работы всех обновленных компонентов

**Входы и зависимости**

- Переобученная модель
- AI Router
- ChatOps
- Safety Policies

**Шаги выполнения**

1. [DVAI-P08-S01] DevOps AI Agent — этап «DevOps AI Agent — Интеграционное тестирование всего пайплайна агента»: Развертывание тестового окружения (Kubernetes namespace)
2. [DVAI-P08-S02] DevOps AI Agent — этап «DevOps AI Agent — Интеграционное тестирование всего пайплайна агента»: Запуск E2E тестов, имитирующих реальные инциденты
3. [DVAI-P08-S03] DevOps AI Agent — этап «DevOps AI Agent — Интеграционное тестирование всего пайплайна агента»: Проверка маршрутизации через AI Router
4. [DVAI-P08-S04] DevOps AI Agent — этап «DevOps AI Agent — Интеграционное тестирование всего пайплайна агента»: Валидация срабатывания Safety Policies на тестовых деструктивных командах
5. [DVAI-P08-S05] DevOps AI Agent — этап «DevOps AI Agent — Интеграционное тестирование всего пайплайна агента»: Проверка отправки уведомлений и запросов подтверждения в ChatOps

**Контрольная точка**

[DVAI-P08-C01] DevOps AI Agent — контроль результата «DevOps AI Agent — Интеграционное тестирование всего пайплайна агента»: Успешное прохождение 100% критических E2E сценариев в тестовом окружении

**Критерии приёмки**

- [DVAI-P08-A01] Для результата «DevOps AI Agent — Интеграционное тестирование всего пайплайна агента»: Агент успешно решает типовые задачи инфраструктуры
- [DVAI-P08-A02] Для результата «DevOps AI Agent — Интеграционное тестирование всего пайплайна агента»: Запрещенные действия надежно блокируются
- [DVAI-P08-A03] Для результата «DevOps AI Agent — Интеграционное тестирование всего пайплайна агента»: Взаимодействие через ChatOps работает без задержек

**Артефакты**

- Отчет об интеграционном тестировании
- Логи выполнения E2E тестов

**Риски и откат**

Риск: Выявление критических багов интеграции. Откат: Перенос релиза, исправление ошибок в изолированных ветках.

#### [DVAI-P09] DevOps AI Agent — Оптимизация потребления токенов и настройка алертинга

**Приоритет:** `medium`

**Цель этапа**

Снизить расход токенов LLM и настроить мониторинг ресурсного горизонта

**Входы и зависимости**

- Метрики использования API
- Код формирования промптов
- Prometheus/Grafana

**Шаги выполнения**

1. [DVAI-P09-S01] DevOps AI Agent — этап «DevOps AI Agent — Оптимизация потребления токенов и настройка алертинга»: Анализ длины контекста, передаваемого в LLM
2. [DVAI-P09-S02] DevOps AI Agent — этап «DevOps AI Agent — Оптимизация потребления токенов и настройка алертинга»: Внедрение механизмов сжатия контекста и суммаризации истории
3. [DVAI-P09-S03] DevOps AI Agent — этап «DevOps AI Agent — Оптимизация потребления токенов и настройка алертинга»: Настройка кэширования типовых ответов
4. [DVAI-P09-S04] DevOps AI Agent — этап «DevOps AI Agent — Оптимизация потребления токенов и настройка алертинга»: Создание дашборда Grafana для мониторинга расхода токенов
5. [DVAI-P09-S05] DevOps AI Agent — этап «DevOps AI Agent — Оптимизация потребления токенов и настройка алертинга»: Настройка алертов в PagerDuty при превышении дневных лимитов

**Контрольная точка**

[DVAI-P09-C01] DevOps AI Agent — контроль результата «DevOps AI Agent — Оптимизация потребления токенов и настройка алертинга»: Средний расход токенов на задачу снижен на 30%, алертинг настроен

**Критерии приёмки**

- [DVAI-P09-A01] Для результата «DevOps AI Agent — Оптимизация потребления токенов и настройка алертинга»: Ресурсный горизонт увеличен с 20-30 дней до минимум 45 дней
- [DVAI-P09-A02] Для результата «DevOps AI Agent — Оптимизация потребления токенов и настройка алертинга»: Дашборд корректно отображает статистику по провайдерам
- [DVAI-P09-A03] Для результата «DevOps AI Agent — Оптимизация потребления токенов и настройка алертинга»: Алерты успешно доставляются при симуляции превышения лимита

**Артефакты**

- Оптимизированный код промптов
- Grafana dashboard JSON

**Риски и откат**

Риск: Потеря важного контекста при сжатии. Откат: Отключение агрессивного сжатия контекста.

#### [DVAI-P10] DevOps AI Agent — Развертывание обновленной версии в production

**Приоритет:** `urgent`

**Цель этапа**

Безопасно обновить агента в production-окружении с минимальным даунтаймом

**Входы и зависимости**

- Успешные результаты интеграционного тестирования
- Helm chart проекта
- План отката

**Шаги выполнения**

1. [DVAI-P10-S01] DevOps AI Agent — этап «DevOps AI Agent — Развертывание обновленной версии в production»: Создание резервной копии базы данных PostgreSQL и ChromaDB
2. [DVAI-P10-S02] DevOps AI Agent — этап «DevOps AI Agent — Развертывание обновленной версии в production»: Сборка новых Docker-образов и публикация в registry
3. [DVAI-P10-S03] DevOps AI Agent — этап «DevOps AI Agent — Развертывание обновленной версии в production»: Обновление конфигурации Helm (версии образов, новые переменные)
4. [DVAI-P10-S04] DevOps AI Agent — этап «DevOps AI Agent — Развертывание обновленной версии в production»: Запуск rolling update в Kubernetes кластере
5. [DVAI-P10-S05] DevOps AI Agent — этап «DevOps AI Agent — Развертывание обновленной версии в production»: Post-deploy проверка (smoke tests) основных функций

**Контрольная точка**

[DVAI-P10-C01] DevOps AI Agent — контроль результата «DevOps AI Agent — Развертывание обновленной версии в production»: Новая версия агента стабильно работает в production без роста ошибок

**Критерии приёмки**

- [DVAI-P10-A01] Для результата «DevOps AI Agent — Развертывание обновленной версии в production»: Обновление прошло без прерывания обслуживания
- [DVAI-P10-A02] Для результата «DevOps AI Agent — Развертывание обновленной версии в production»: Метрики производительности в норме
- [DVAI-P10-A03] Для результата «DevOps AI Agent — Развертывание обновленной версии в production»: Агент успешно обрабатывает новые события

**Артефакты**

- Логи развертывания
- Подтверждение успешного релиза

**Риски и откат**

Риск: Сбой при обновлении базы данных или несовместимость версий. Откат: Использование Helm rollback для возврата к предыдущему релизу.

### Ключевые риски

| Риск | Влияние | Мера | Триггер отката |
|---|---|---|---|
| Ограниченный ресурсный горизонт на токенах (20–30 дней) | Остановка работы агента из-за исчерпания лимитов API | Мониторинг расхода токенов и настройка алертов при приближении к лимиту | Достижение 90% лимита токенов |
| Неверные действия агента при автоматизации | Повреждение инфраструктуры или нарушение работы сервисов | Внедрение строгой системы запретов и умной эскалации | Многократные сбои или обнаружение критической ошибки |
| Зависимость от внешних LLM-провайдеров | Недоступность агента при сбоях на стороне провайдера | Поддержка локальных моделей (Ollama) как резервного варианта | Сбой API OpenAI/Gemini более чем на 15 минут |

### Эксплуатационные контроли

| Контроль | Доказательство | Периодичность/триггер |
|---|---|---|
| Мониторинг очереди задач Redis | Метрики длины очереди и времени обработки | Непрерывно |
| Проверка успешности выполнения навыков | Логи выполнения навыков и статистика в PostgreSQL | После каждой задачи |
| Анализ срабатываний системы эскалации | Отчеты об инцидентах в PagerDuty | Еженедельно |

### Стратегия проверки

- Модульное тестирование новых навыков в Skill Library
- Интеграционное тестирование взаимодействия агента с Knowledge Base
- Проверка корректности работы AI router на тестовых сценариях
- Тестирование системы эскалации путем симуляции многократных сбоев
- Оценка качества переобученной модели на валидационном датасете

### Примечания к документации

- Сохранить текущую структуру README.md в репозиториях, дополнив разделы о ChatOps, AI router и системе запретов. Уточнить процесс переобучения модели и управления токенами.

### Связи

- Kaneo: https://kaneo.nodkeys.com/project/px9zymudrmv2f29rx81o6s3s
- Forgejo: https://git.nodkeys.com/ilea/devops-ai-dashboard
- GitHub: https://github.com/sileade/devops-ai-dashboard
- Git policy: двусторонняя fast-forward-only; force-push запрещён; divergence требует ручного merge.

<!-- KANEO-PROCESS-DOCS:END -->
