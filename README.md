# @orieken/saturday-cucumber-starter

A starter template project demonstrating how to consume the `@orieken/saturday-*` ecosystem packages to build an enterprise-grade test automation suite.

## 📦 Saturday Framework Packages

The Saturday Framework is a comprehensive testing ecosystem with multiple packages for different use cases. This starter includes the **core packages**, and you can add optional packages as needed.

### Core Packages (Included)

#### 🎯 `@orieken/saturday-core`
**Purpose**: Foundation package with base classes and patterns for building test automation frameworks.

**Features**:
- Base classes for Sites, Pages, Elements, and Flows
- ML-powered visual validation (Detectors, Trainers, Models)
- Page Object Model utilities
- Console logging utilities

**Installation**: Already included in this starter

```bash
pnpm add -D @orieken/saturday-core
```

#### 🥒 `@orieken/saturday-cucumber`
**Purpose**: Cucumber integration with Playwright lifecycle management.

**Features**:
- Custom World with Playwright context
- Browser lifecycle hooks (setup/teardown)
- Video recording and screenshot attachment
- Console log capture
- Multi-browser support (Chrome, Firefox, WebKit)

**Installation**: Already included in this starter

```bash
pnpm add -D @orieken/saturday-cucumber
```

---

### Optional Packages (Add as Needed)

#### 📊 `@orieken/saturday-cucumber-indexer`
**Purpose**: Index and catalog your Cucumber feature files for documentation and analysis.

**Use Cases**:
- Generate feature file catalogs
- Create test documentation
- Track test coverage by feature
- Export feature metadata to backends

**Installation**:
```bash
pnpm add -D @orieken/saturday-cucumber-indexer
```

**Usage**:
```bash
# Index features and output to JSON
npx saturday-cucumber-indexer --features ./features --out ./cucumber-index.json

# Post to a backend
npx saturday-cucumber-indexer --features ./features --backend https://api.example.com
```

---

#### 🔭 `@orieken/saturday-cucumber-otel-formatter`
**Purpose**: OpenTelemetry formatter for Cucumber to send test execution traces to observability platforms.

**Use Cases**:
- Monitor test execution in Grafana/Jaeger
- Track test performance over time
- Correlate test failures with system metrics
- Distributed tracing for E2E tests

**Installation**:
```bash
pnpm add -D @orieken/saturday-cucumber-otel-formatter
```

**Configuration** (cucumber.js):
```javascript
module.exports = {
  default: {
    format: [
      '@orieken/saturday-cucumber-otel-formatter'
    ]
  }
};
```

---

#### 📡 `@orieken/saturday-playwright-otel-reporter`
**Purpose**: OpenTelemetry reporter for Playwright Test to send test traces to observability platforms.

**Use Cases**:
- Monitor Playwright test execution
- Track test suite performance
- Visualize test execution in Grafana
- Custom metrics and span attributes

**Installation**:
```bash
pnpm add -D @orieken/saturday-playwright-otel-reporter
```

**Configuration** (playwright.config.ts):
```typescript
import { SaturdayOtelReporter } from '@orieken/saturday-playwright-otel-reporter';

export default {
  reporter: [
    ['list'],
    [SaturdayOtelReporter, { /* options */ }]
  ]
};
```

---

#### 🔥 `@orieken/saturday-playwright-heatmap`
**Purpose**: Track user interactions and generate heatmaps for visual analysis.

**Use Cases**:
- Visualize where users click during tests
- Identify UI hotspots and cold spots
- Validate interaction coverage
- Generate interaction reports

**Installation**:
```bash
pnpm add -D @orieken/saturday-playwright-heatmap
```

**Usage**:
```typescript
import { HeatmapTracker } from '@orieken/saturday-playwright-heatmap';

const tracker = new HeatmapTracker(page);
await tracker.startTracking();
// ... perform test actions ...
const data = await tracker.stopTracking();
```

---

#### 🧪 `@orieken/saturday-ml-analyzer`
**Purpose**: ML-powered analysis of heatmap data to identify patterns and anomalies.

**Use Cases**:
- Analyze interaction patterns
- Identify cold spots (untested UI areas)
- Calculate coverage scores
- Cluster interaction hotspots

**Installation**:
```bash
pnpm add -D @orieken/saturday-ml-analyzer
```

**Usage**:
```typescript
import { HeatmapAnalyzer } from '@orieken/saturday-ml-analyzer';

const analyzer = new HeatmapAnalyzer();
const result = analyzer.analyze(testData);
console.log(`Coverage: ${result.coverageScore}%`);
console.log(`Cold spots: ${result.coldSpots.length}`);
```

---

#### ⚡ `@orieken/saturday-playwright-k6-exporter`
**Purpose**: Export Playwright tests to k6 performance testing scripts.

**Use Cases**:
- Convert UI tests to load tests
- Performance testing with k6
- Reuse test scenarios for load testing
- Generate k6 scripts from Playwright traces

**Installation**:
```bash
pnpm add -D @orieken/saturday-playwright-k6-exporter
```

**Usage**:
```typescript
import { k6Export } from '@orieken/saturday-playwright-k6-exporter';

// In your Playwright test
test.use({ k6Export: true });
```

---

#### 🔒 `@orieken/saturday-k6-redaction-basic`
**Purpose**: Redact sensitive data from k6 scripts and traces.

**Use Cases**:
- Remove credentials from exported scripts
- Sanitize API tokens
- Redact PII from test data
- Secure k6 script sharing

**Installation**:
```bash
pnpm add -D @orieken/saturday-k6-redaction-basic
```

**Usage**:
```typescript
import { redactSensitiveData } from '@orieken/saturday-k6-redaction-basic';

const sanitized = redactSensitiveData(k6Script);
```

---

## 🚀 Quick Start

### Installation

```bash
# Clone the starter
git clone https://github.com/orieken/saturday-cucumber-starter.git
cd saturday-cucumber-starter

# Install dependencies
pnpm install

# Run cucumber tests
pnpm run cucumber
```

### Adding Optional Packages

Choose packages based on your needs:

```bash
# For OpenTelemetry observability
pnpm add -D @orieken/saturday-cucumber-otel-formatter @orieken/saturday-playwright-otel-reporter

# For heatmap analysis
pnpm add -D @orieken/saturday-playwright-heatmap @orieken/saturday-ml-analyzer

# For performance testing
pnpm add -D @orieken/saturday-playwright-k6-exporter @orieken/saturday-k6-redaction-basic

# For feature indexing
pnpm add -D @orieken/saturday-cucumber-indexer
```

---

## 🤖 AI-Powered Code Generation with Saturday MCP

The **Saturday MCP Server** is a development tool that enables AI assistants (like Claude) to generate Saturday framework code for you. It's **not a runtime dependency** - think of it as an intelligent code generator that helps you build your test automation faster.

### What is MCP?

MCP (Model Context Protocol) is a standardized way for AI assistants to interact with external tools. The Saturday MCP Server provides tools for:

- 🏗️ **Code Generation**: Sites, Pages, Flows, Elements, Services, Step Definitions
- 🔍 **Analysis**: Framework structure, pattern compliance, metrics
- ✅ **Validation**: Schema validation, pattern validation, naming conventions

### Setting Up Saturday MCP Server

#### 1. Build the MCP Server

```bash
# From the monorepo root
cd saturday-mcp
go mod download
go build -o bin/saturday-mcp ./cmd/saturday-mcp
```

#### 2. Configure Your AI Assistant

##### For Claude Desktop

Add to `~/Library/Application Support/Claude/claude_desktop_config.json`:

```json
{
  "mcpServers": {
    "saturday": {
      "command": "/path/to/saturday-monorepo/saturday-mcp/bin/saturday-mcp"
    }
  }
}
```

##### For VS Code with MCP Extension

Add to `.vscode/settings.json`:

```json
{
  "mcp.servers": {
    "saturday": {
      "command": "/path/to/saturday-monorepo/saturday-mcp/bin/saturday-mcp"
    }
  }
}
```

#### 3. Restart Your AI Assistant

After configuration, restart Claude Desktop or VS Code to load the MCP server.

### Using the MCP Server

Once configured, you can ask your AI assistant to generate code:

#### Example: Generate a Page Object

**You ask Claude:**
> "Generate a LoginPage class for the Saturday framework with username, password fields and a submit button"

**Claude uses the MCP server** and returns:

```typescript
import { BasePage } from '@orieken/saturday-core';
import { Page } from 'playwright';

export class LoginPage extends BasePage {
  constructor(page: Page) {
    super(page, '/login');
  }

  protected initializeElements(): void {
    this.registerElement('usernameInput', '#username');
    this.registerElement('passwordInput', '#password');
    this.registerElement('submitButton', 'button[type="submit"]');
  }

  protected initializeFilters(): void {
    // Add filters as needed
  }

  async login(username: string, password: string): Promise<void> {
    await this.getElement('usernameInput').fill(username);
    await this.getElement('passwordInput').fill(password);
    await this.getElement('submitButton').click();
  }
}
```

#### Example: Generate Step Definitions

**You ask Claude:**
> "Generate Cucumber step definitions for logging in with username and password"

**Claude generates:**

```typescript
import { Given, When, Then } from '@cucumber/cucumber';
import { expect } from '@playwright/test';

Given('I am on the login page', async function() {
  const loginPage = this.site.getPage('login');
  await loginPage.visit();
});

When('I login with username {string} and password {string}', async function(username: string, password: string) {
  const loginPage = this.site.getPage('login');
  await loginPage.login(username, password);
});

Then('I should be logged in', async function() {
  await expect(this.page).toHaveURL(/\/dashboard/);
});
```

#### Example: Generate a Site Class

**You ask Claude:**
> "Generate a Site class for an e-commerce application with home, product, and cart pages"

**Claude generates:**

```typescript
import { BaseSite } from '@orieken/saturday-core';
import { Page } from 'playwright';
import { HomePage } from './pages/home-page';
import { ProductPage } from './pages/product-page';
import { CartPage } from './pages/cart-page';

export class EcommerceSite extends BaseSite {
  constructor(page: Page, baseUrl: string) {
    super(page, baseUrl);
  }

  protected initializePages(): void {
    this.registerPage('home', new HomePage(this.page));
    this.registerPage('product', new ProductPage(this.page));
    this.registerPage('cart', new CartPage(this.page));
  }

  protected initializeFlows(): void {
    // Add flows as needed
  }
}
```

### Available MCP Tools

The Saturday MCP Server provides these tools (some planned for future releases):

| Tool | Status | Description |
|------|--------|-------------|
| `list_tools` | ✅ Implemented | List all available tools |
| `generate_site` | 🚧 Planned | Generate Site classes |
| `generate_page` | 🚧 Planned | Generate Page classes |
| `generate_flow` | 🚧 Planned | Generate Flow classes |
| `generate_steps` | 🚧 Planned | Generate Cucumber step definitions |
| `generate_element` | 🚧 Planned | Generate custom Element classes |
| `generate_service` | 🚧 Planned | Generate API service classes |
| `analyze_framework` | 🚧 Planned | Analyze framework structure |
| `validate_patterns` | 🚧 Planned | Validate code patterns |

### Benefits of Using MCP

✅ **Consistency**: Generated code follows Saturday framework patterns  
✅ **Speed**: Generate boilerplate code in seconds  
✅ **Best Practices**: Built-in validation and pattern enforcement  
✅ **Learning**: See examples of proper framework usage  
✅ **Productivity**: Focus on test logic, not boilerplate  

### MCP vs. Runtime Dependencies

**Important**: The Saturday MCP Server is a **development tool**, not a runtime dependency:

```
┌─────────────────────────────────────────┐
│         Development Time                │
│                                         │
│  You + AI + MCP Server                 │
│         ↓                               │
│  Generate Code                          │
│         ↓                               │
│  Add to Project                         │
└─────────────────────────────────────────┘
                ↓
┌─────────────────────────────────────────┐
│         Runtime (Test Execution)        │
│                                         │
│  Your Tests                             │
│  + @orieken/saturday-core              │
│  + @orieken/saturday-cucumber          │
│  (MCP Server NOT needed)                │
└─────────────────────────────────────────┘
```

### Troubleshooting MCP

**MCP server not appearing in Claude:**
- Check the path in `claude_desktop_config.json` is correct
- Ensure the binary is executable: `chmod +x bin/saturday-mcp`
- Restart Claude Desktop completely

**"Command not found" error:**
- Use absolute paths in the configuration
- Verify the binary exists: `ls -la /path/to/saturday-mcp/bin/saturday-mcp`

**MCP server crashes:**
- Check logs in Claude Desktop: `~/Library/Logs/Claude/`
- Rebuild the server: `cd saturday-mcp && go build -o bin/saturday-mcp ./cmd/saturday-mcp`

---

## 📖 Package Compatibility Matrix

| Package | Requires | Works With |
|---------|----------|------------|
| `saturday-core` | - | All packages |
| `saturday-cucumber` | `saturday-core` | Cucumber, OpenTelemetry |
| `saturday-cucumber-indexer` | - | Cucumber |
| `saturday-cucumber-otel-formatter` | - | Cucumber, OpenTelemetry |
| `saturday-playwright-otel-reporter` | - | Playwright, OpenTelemetry |
| `saturday-playwright-heatmap` | - | Playwright |
| `saturday-ml-analyzer` | - | Heatmap data |
| `saturday-playwright-k6-exporter` | - | Playwright, k6 |
| `saturday-k6-redaction-basic` | - | k6 scripts |

---

## 🎓 Example Configurations

### Minimal Setup (Current)
```json
{
  "devDependencies": {
    "@orieken/saturday-core": "workspace:*",
    "@orieken/saturday-cucumber": "workspace:*"
  }
}
```

### Full Observability Stack
```json
{
  "devDependencies": {
    "@orieken/saturday-core": "workspace:*",
    "@orieken/saturday-cucumber": "workspace:*",
    "@orieken/saturday-cucumber-otel-formatter": "workspace:*",
    "@orieken/saturday-playwright-otel-reporter": "workspace:*"
  }
}
```

### Complete Testing Suite
```json
{
  "devDependencies": {
    "@orieken/saturday-core": "workspace:*",
    "@orieken/saturday-cucumber": "workspace:*",
    "@orieken/saturday-cucumber-indexer": "workspace:*",
    "@orieken/saturday-cucumber-otel-formatter": "workspace:*",
    "@orieken/saturday-playwright-heatmap": "workspace:*",
    "@orieken/saturday-ml-analyzer": "workspace:*",
    "@orieken/saturday-playwright-k6-exporter": "workspace:*",
    "@orieken/saturday-k6-redaction-basic": "workspace:*"
  }
}
```

---

# Playwright Testing Framework - Architectural Overview (Legacy Reference)

## Executive Summary

This document outlines a comprehensive, enterprise-grade testing framework built on Playwright and Cucumber, designed with clean architecture principles and modern testing practices. The framework provides a unified approach to UI, API, infrastructure, and ML-powered visual validation testing through a site-centric facade pattern.

## Core Architecture Principles

### 1. Clean Separation of Concerns

```mermaid
graph TB
    subgraph "Test Layer (features/)"
        A[Feature Files] --> B[Step Definitions]
        B --> C[Hooks & World]
    end
    
    subgraph "Framework Layer (lib/)"
        D[Sites] --> E[Pages]
        D --> F[Flows]
        D --> G[Services]
        D --> H[Tools]
        D --> I[ML Components]
    end
    
    B --> D
    
    style A fill:#e1f5fe
    style B fill:#e1f5fe
    style C fill:#e1f5fe
    style D fill:#f3e5f5
    style E fill:#f3e5f5
    style F fill:#f3e5f5
    style G fill:#f3e5f5
    style H fill:#f3e5f5
    style I fill:#f3e5f5
```

### 2. Site-Centric Design Pattern

The **Site** serves as the primary facade providing unified access to all testing capabilities:

```mermaid
classDiagram
    class BaseSite {
        +page: Page
        +baseUrl: string
        +pages: Map~string, BasePage~
        +flows: Map~string, BaseFlow~
        +services: ServicesFacade
        +tools: ToolsFacade
        +trainers: TrainersFacade
        +detectors: DetectorsFacade
        +models: ModelsFacade
        +getPage(name): BasePage
        +getFlow(name): BaseFlow
        +visit(): Promise~void~
    }
    
    class FooSite {
        +homePage: HomePage
        +productPage: ProductPage
        +loginFlow: LoginFlow
        +userService: UserService
        +productService: ProductService
        +trainProductGallery(): Promise~void~
        +validateVisualBaseline(): Promise~ValidationResult~
    }
    
    class ServicesFacade {
        +userService: UserService
        +productService: ProductService
        +orderService: OrderService
    }
    
    class ToolsFacade {
        +database: DatabaseTools
        +messaging: MessagingTools
        +ssh: SSHTools
    }
    
    class TrainersFacade {
        +screenshotTrainer: ScreenshotTrainer
        +elementTrainer: ElementTrainer
        +pageTrainer: PageTrainer
    }
    
    class DetectorsFacade {
        +anomalyDetector: AnomalyDetector
        +regressionDetector: RegressionDetector
        +layoutDetector: LayoutDetector
    }
    
    BaseSite <|-- FooSite
    BaseSite --> ServicesFacade
    BaseSite --> ToolsFacade
    BaseSite --> TrainersFacade
    BaseSite --> DetectorsFacade
```

## Framework Architecture Layers

### 1. UI Testing Layer

```mermaid
graph LR
    subgraph "Pages"
        A[HomePage] --> A1[Navigation Partial]
        A --> A2[Hero Partial]
        B[ProductPage] --> B1[Gallery Partial]
        B --> B2[Reviews Partial]
        C[CheckoutPage] --> C1[Payment Partial]
    end
    
    subgraph "Elements"
        D[ButtonElement]
        E[InputElement]
        F[LinkElement]
    end
    
    subgraph "Flows"
        G[LoginFlow]
        H[SearchFlow]
        I[CheckoutFlow]
    end
    
    A --> D
    A --> E
    A --> F
    G --> A
    H --> A
    H --> B
    I --> C
    
    style A fill:#bbdefb
    style B fill:#bbdefb
    style C fill:#bbdefb
    style G fill:#c8e6c9
    style H fill:#c8e6c9
    style I fill:#c8e6c9
```

**Key Components:**
- **Pages**: Container-based page objects with element registration
- **Elements**: Typed UI element wrappers (Button, Input, Link, etc.)
- **Partials**: Reusable UI components across multiple pages
- **Flows**: Business process automation (login, search, checkout)

### 2. API Testing Layer

```mermaid
sequenceDiagram
    participant Test as Test Step
    participant Site as FooSite
    participant Service as UserService
    participant Mock as ServiceMock
    participant API as External API
    
    Test->>Site: site.services.userService.createUser(data)
    Site->>Service: createUser(data)
    
    alt Mocking Enabled
        Service->>Mock: getMockResponse('/users', 'POST')
        Mock-->>Service: mockUser
        Service-->>Site: mockUser
    else Real API Call
        Service->>API: POST /api/users
        API-->>Service: { user: userData }
        Service-->>Site: user
    end
    
    Site-->>Test: user
```

**Key Components:**
- **Service Wrappers**: Type-safe API client wrappers
- **Mock System**: Built-in response mocking with fluent API
- **Request/Response Handling**: Automatic serialization/deserialization
- **Authentication**: Token management and session handling

### 3. Infrastructure Testing Layer

```mermaid
graph TB
    subgraph "Tool Wrappers"
        A[SSH Client] --> A1[Command Execution]
        A --> A2[File Transfer]
        A --> A3[Tunnel Management]
        
        B[Database Clients] --> B1[MySQL]
        B --> B2[PostgreSQL]
        B --> B3[MongoDB]
        B --> B4[Redis]
        
        C[Messaging Clients] --> C1[AMQP/RabbitMQ]
        C --> C2[Apache Kafka]
        C --> C3[AWS SQS]
        C --> C4[MQTT]
        
        D[Cloud Services] --> D1[AWS SDK]
        D --> D2[Azure SDK]
        D --> D3[GCP SDK]
        D --> D4[Docker API]
    end
    
    subgraph "Connection Management"
        E[Connection Pool]
        F[Retry Handler]
        G[Credential Manager]
    end
    
    A --> E
    B --> E
    C --> E
    D --> E
    
    E --> F
    E --> G
    
    style A fill:#fff3e0
    style B fill:#fff3e0
    style C fill:#fff3e0
    style D fill:#fff3e0
```

**Key Components:**
- **External System Clients**: SSH, databases, message queues, cloud services
- **Connection Management**: Pooling, retry logic, credential handling
- **Health Monitoring**: Connection status and system health checks
- **Resource Cleanup**: Automatic connection management

### 4. ML Visual Validation Layer

```mermaid
flowchart TD
    A[Screenshot Capture] --> B[Image Preprocessing]
    B --> C{Training or Detection?}
    
    C -->|Training| D[Add to Training Data]
    D --> E[Train Model]
    E --> F[Save Model]
    F --> G[Model Registry]
    
    C -->|Detection| H[Load Model]
    H --> I[Run Inference]
    I --> J[Analyze Results]
    J --> K{Anomalies Found?}
    
    K -->|Yes| L[Generate Anomaly Report]
    K -->|No| M[Validation Passed]
    
    L --> N[Detailed Results]
    M --> N
    
    subgraph "ML Models"
        O[Anomaly Detection]
        P[Regression Testing]
        Q[Layout Validation]
        R[Element Recognition]
    end
    
    E --> O
    E --> P
    E --> Q
    E --> R
    
    H --> O
    H --> P
    H --> Q
    H --> R
    
    style A fill:#e8f5e8
    style B fill:#e8f5e8
    style D fill:#fff9c4
    style E fill:#fff9c4
    style H fill:#f3e5f5
    style I fill:#f3e5f5
```

**Key Components:**
- **Training Pipeline**: Screenshot collection, preprocessing, model training
- **Detection Pipeline**: Model loading, inference, anomaly analysis
- **Model Management**: Versioning, storage, deployment
- **Visual Analysis**: Pixel-level comparison, layout validation, element detection

## Directory Structure & Organization

```mermaid
graph TB
    subgraph "Project Root"
        A[features/] --> A1[step_definitions/]
        A --> A2[support/hooks/]
        A --> A3[support/world/]
        
        B[lib/] --> B1[base/]
        B --> B2[elements/]
        B --> B3[tools/]
        B --> B4[ml/]
        B --> B5[sites/]
        
        B5 --> C[foo/]
        C --> C1[pages/]
        C --> C2[flows/]
        C --> C3[services/]
        C --> C4[mocks/]
        C --> C5[ml/]
        
        B5 --> D[bar/]
        B5 --> E[baz/]
        
        F[ml-models/] --> F1[anomaly-detection/]
        F --> F2[regression/]
        F --> F3[metadata/]
        
        G[training-data/] --> G1[screenshots/]
        G --> G2[metadata/]
        
        H[reports/] --> H1[cucumber/]
        H --> H2[ml-reports/]
        H --> H3[screenshots/]
    end
    
    style A fill:#e1f5fe
    style B fill:#f3e5f5
    style F fill:#fff3e0
    style G fill:#fff3e0
    style H fill:#e8f5e8
```

### Framework Organization Principles

1. **Separation by Concern**: Each directory has a single responsibility
2. **Site Isolation**: Each site maintains its own complete structure
3. **Shared Components**: Common elements and tools are reusable
4. **Data Segregation**: ML models and training data are externalized

## Testing Workflow Patterns

### 1. UI-Only Testing Flow

```mermaid
sequenceDiagram
    participant Test as Cucumber Step
    participant Site as FooSite
    participant Page as HomePage
    participant Element as SearchInput
    
    Test->>Site: new FooSite(page)
    Test->>Site: site.homePage.visit()
    Site->>Page: visit()
    Page->>Page: waitForLoad()
    
    Test->>Site: site.searchFlow.execute({query: 'laptop'})
    Site->>Page: performSearch('laptop')
    Page->>Element: type('laptop')
    Page->>Element: click()
    
    Test->>Site: site.searchPage.getResultsCount()
    Site-->>Test: resultsCount
```

### 2. API + UI Integration Testing Flow

```mermaid
sequenceDiagram
    participant Test as Cucumber Step
    participant Site as FooSite
    participant Service as UserService
    participant API as Backend API
    participant Page as ProfilePage
    
    Test->>Site: site.services.userService.createUser(userData)
    Site->>Service: createUser(userData)
    Service->>API: POST /api/users
    API-->>Service: {user: createdUser}
    Service-->>Site: createdUser
    Site-->>Test: createdUser
    
    Test->>Site: site.loginFlow.execute({username, password})
    Site->>Page: login via UI
    
    Test->>Site: site.profilePage.getDisplayName()
    Site->>Page: getDisplayName()
    Page-->>Site: displayName
    Site-->>Test: displayName
    
    Note over Test: Assert API data matches UI display
```

### 3. Complete Integration Testing Flow

```mermaid
sequenceDiagram
    participant Test as Cucumber Step
    participant Site as FooSite
    participant DB as Database Tool
    participant MQ as Message Queue
    participant ML as ML Detector
    participant UI as UI Page
    
    Test->>Site: Setup test environment
    Site->>DB: Insert test data
    DB-->>Site: Success
    
    Test->>Site: Perform UI actions
    Site->>UI: Navigate and interact
    UI->>MQ: Trigger background process
    
    Test->>Site: Validate processing
    Site->>DB: Query updated data
    DB-->>Site: Updated records
    
    Test->>Site: Validate UI state
    Site->>ML: Visual validation
    ML-->>Site: Validation result
    
    Site-->>Test: Complete validation results
```

## ML Visual Validation Architecture

### Training Workflow

```mermaid
flowchart LR
    A[Test Execution] --> B[Screenshot Capture]
    B --> C[Metadata Collection]
    C --> D[Image Preprocessing]
    D --> E[Training Data Storage]
    
    E --> F[Model Training]
    F --> G[Model Validation]
    G --> H{Quality Check}
    
    H -->|Pass| I[Model Deployment]
    H -->|Fail| J[Retrain with More Data]
    J --> F
    
    I --> K[Model Registry]
    
    subgraph "Training Data"
        L[Screenshots]
        M[Metadata]
        N[Labels]
    end
    
    E --> L
    C --> M
    A --> N
    
    style A fill:#e3f2fd
    style F fill:#fff3e0
    style I fill:#e8f5e8
```

### Detection Workflow

```mermaid
flowchart LR
    A[Page Load] --> B[Screenshot Capture]
    B --> C[Image Preprocessing]
    C --> D[Model Loading]
    D --> E[Inference]
    E --> F[Result Analysis]
    
    F --> G{Anomalies?}
    G -->|Yes| H[Generate Report]
    G -->|No| I[Validation Pass]
    
    H --> J[Anomaly Details]
    J --> K[Test Failure]
    
    I --> L[Continue Test]
    
    subgraph "Models"
        M[Anomaly Detection]
        N[Layout Validation]
        O[Element Recognition]
    end
    
    D --> M
    D --> N
    D --> O
    
    style A fill:#e3f2fd
    style E fill:#fff3e0
    style H fill:#ffebee
    style I fill:#e8f5e8
```

## Service Architecture & Mocking

### Service Layer Design

```mermaid
classDiagram
    class BaseService {
        +baseUrl: string
        +page: Page
        +authToken: string
        +makeRequest(endpoint, options): Promise~T~
        +get(endpoint, params): Promise~T~
        +post(endpoint, data): Promise~T~
        +enableMocking(): void
        +addMockResponse(endpoint, response): void
    }
    
    class UserService {
        +createUser(userData): Promise~User~
        +getUserById(id): Promise~User~
        +updateUser(id, data): Promise~User~
        +deleteUser(id): Promise~void~
        +searchUsers(params): Promise~UserList~
    }
    
    class ProductService {
        +createProduct(data): Promise~Product~
        +getProductById(id): Promise~Product~
        +searchProducts(params): Promise~ProductList~
        +updateStock(id, inStock): Promise~Product~
    }
    
    class MockResponseBuilder {
        +get(endpoint): EndpointBuilder
        +post(endpoint): EndpointBuilder
        +returns(response): EndpointBuilder
        +withDelay(ms): EndpointBuilder
        +throwsError(error): EndpointBuilder
        +applyTo(service): void
    }
    
    BaseService <|-- UserService
    BaseService <|-- ProductService
    MockResponseBuilder --> BaseService
```

### Mocking Strategy

```mermaid
sequenceDiagram
    participant Test as Test Setup
    participant Builder as MockResponseBuilder
    participant Service as UserService
    participant Test2 as Test Execution
    
    Test->>Builder: MockResponseBuilder.create()
    Test->>Builder: .get('/api/users').returns(mockUsers)
    Test->>Builder: .post('/api/users').throwsError(error)
    Test->>Builder: .applyTo(userService)
    
    Builder->>Service: enableMocking()
    Builder->>Service: addMockResponse('/api/users', mockUsers, 'GET')
    Builder->>Service: addMockResponse('/api/users', error, 'POST')
    
    Test2->>Service: getUserById('123')
    Service-->>Test2: mockUser
    
    Test2->>Service: createUser(userData)
    Service-->>Test2: throws error
```

## Tool Integration Architecture

### External System Connections

```mermaid
graph TB
    subgraph "Framework"
        A[Site Facade]
        B[Tools Facade]
    end
    
    subgraph "Tool Clients"
        C[SSH Client]
        D[Database Client]
        E[Message Queue Client]
        F[Cloud Service Client]
    end
    
    subgraph "External Systems"
        G[Remote Servers]
        H[Databases]
        I[Message Brokers]
        J[Cloud Services]
    end
    
    subgraph "Connection Management"
        K[Connection Pool]
        L[Retry Handler]
        M[Health Monitor]
    end
    
    A --> B
    B --> C
    B --> D
    B --> E
    B --> F
    
    C --> G
    D --> H
    E --> I
    F --> J
    
    C --> K
    D --> K
    E --> K
    F --> K
    
    K --> L
    K --> M
    
    style A fill:#e3f2fd
    style G fill:#fff3e0
    style H fill:#fff3e0
    style I fill:#fff3e0
    style J fill:#fff3e0
```

## Configuration Management

### Multi-Environment Configuration

```mermaid
graph LR
    subgraph "Environment Configs"
        A[development.json]
        B[staging.json]
        C[production.json]
    end
    
    subgraph "Framework Config"
        D[ml-config.ts]
        E[browser-config.ts]
        F[tool-config.ts]
    end
    
    subgraph "Site Configs"
        G[foo-config.ts]
        H[bar-config.ts]
        I[baz-config.ts]
    end
    
    subgraph "Runtime"
        J[Config Manager]
        K[Environment Detection]
        L[Config Merging]
    end
    
    A --> J
    B --> J
    C --> J
    D --> J
    E --> J
    F --> J
    G --> J
    H --> J
    I --> J
    
    J --> K
    K --> L
    L --> M[Final Config]
    
    style A fill:#e8f5e8
    style B fill:#fff9c4
    style C fill:#ffebee
```

## Performance & Scalability

### Parallel Execution Strategy

```mermaid
graph TB
    subgraph "Test Orchestration"
        A[Test Runner]
        B[Worker Pool]
    end
    
    subgraph "Worker 1"
        C[Browser 1]
        D[FooSite 1]
        E[ML Models 1]
    end
    
    subgraph "Worker 2"
        F[Browser 2]
        G[BarSite 2]
        H[ML Models 2]
    end
    
    subgraph "Worker N"
        I[Browser N]
        J[BazSite N]
        K[ML Models N]
    end
    
    subgraph "Shared Resources"
        L[Model Storage]
        M[Training Data]
        N[Configuration]
    end
    
    A --> B
    B --> C
    B --> F
    B --> I
    
    C --> D
    F --> G
    I --> J
    
    D --> E
    G --> H
    J --> K
    
    E --> L
    H --> L
    K --> L
    
    E --> M
    H --> M
    K --> M
    
    D --> N
    G --> N
    J --> N
```

### Resource Management

```mermaid
sequenceDiagram
    participant Runner as Test Runner
    participant Pool as Connection Pool
    participant DB as Database
    participant ML as ML Service
    participant Cleanup as Cleanup Service
    
    Runner->>Pool: Request connections
    Pool->>DB: Establish connections
    Pool->>ML: Load models
    
    Note over Runner,ML: Test execution
    
    Runner->>Cleanup: Test completion
    Cleanup->>DB: Close connections
    Cleanup->>ML: Unload models
    Cleanup->>Pool: Reset pool
    
    Pool-->>Runner: Resources released
```

## Usage Examples

### Basic UI Testing

```typescript
// Step definition example
Given('I am on the homepage', async function (this: CustomWorld) {
  const site = new FooSite(this.page);
  await site.homePage.visit();
});

When('I search for {string}', async function (this: CustomWorld, query: string) {
  const site = new FooSite(this.page);
  await site.searchFlow.execute({ query });
});

Then('I should see search results', async function (this: CustomWorld) {
  const site = new FooSite(this.page);
  const resultsCount = await site.searchPage.getResultsCount();
  expect(resultsCount).toBeGreaterThan(0);
});
```

### API Integration Testing

```typescript
// Combined API + UI testing
Given('I have a user account', async function (this: CustomWorld) {
  const site = new FooSite(this.page);
  
  // Create user via API
  this.testUser = await site.services.userService.createUser({
    email: 'test@example.com',
    password: 'TestPassword123!',
    firstName: 'Test',
    lastName: 'User'
  });
});

When('I login through the UI', async function (this: CustomWorld) {
  const site = new FooSite(this.page);
  await site.loginFlow.execute({
    username: this.testUser.email,
    password: 'TestPassword123!'
  });
});

Then('my profile should show correct information', async function (this: CustomWorld) {
  const site = new FooSite(this.page);
  await site.profilePage.visit();
  
  const displayName = await site.profilePage.getDisplayName();
  expect(displayName).toBe(`${this.testUser.firstName} ${this.testUser.lastName}`);
});
```

### ML Visual Validation

```typescript
// Visual regression testing
Given('I establish a visual baseline', async function (this: CustomWorld) {
  const site = new FooSite(this.page);
  await site.trainers.trainCurrentPage('homepage_baseline');
});

Then('the page should match the baseline', async function (this: CustomWorld) {
  const site = new FooSite(this.page);
  const result = await site.detectors.validateCurrentPage('homepage_baseline');
  
  expect(result.isValid).toBe(true);
  expect(result.confidence).toBeGreaterThan(0.9);
});

And('there should be no layout anomalies', async function (this: CustomWorld) {
  const site = new FooSite(this.page);
  const anomalies = await site.detectors.layoutDetector.detectAnomalies();
  expect(anomalies).toHaveLength(0);
});
```

### Infrastructure Testing

```typescript
// End-to-end integration with infrastructure
Given('I have test data in the system', async function (this: CustomWorld) {
  const site = new FooSite(this.page);
  
  // Setup database
  await site.tools.database.mysql.insertOne('users', {
    id: 'test-user-123',
    email: 'test@example.com'
  });
  
  // Setup message queue
  await site.tools.messaging.amqp.createQueue('test-notifications');
});

When('I trigger a background process', async function (this: CustomWorld) {
  const site = new FooSite(this.page);
  
  // UI action that triggers background processing
  await site.orderPage.submitOrder();
  
  // Verify message was published
  const message = await site.tools.messaging.amqp.waitForMessage('test-notifications');
  expect(message.orderId).toBeDefined();
});

Then('the system should process correctly', async function (this: CustomWorld) {
  const site = new FooSite(this.page);
  
  // Verify database was updated
  const orders = await site.tools.database.mysql.query(
    'SELECT * FROM orders WHERE user_id = ?',
    ['test-user-123']
  );
  
  expect(orders).toHaveLength(1);
  expect(orders[0].status).toBe('processed');
});
```

## Benefits & Value Proposition

### Developer Benefits
- **Unified API**: Single site facade for all testing operations
- **Type Safety**: Full TypeScript support with IntelliSense
- **Clean Architecture**: Clear separation of concerns
- **Easy Extensibility**: Simple to add new capabilities

### Testing Benefits
- **Comprehensive Coverage**: UI, API, infrastructure, visual validation
- **Efficient Workflows**: Reusable flows and components
- **Reliable Results**: Built-in retry logic and error handling
- **Scalable Execution**: Parallel test execution support

### Maintenance Benefits
- **Modular Design**: Independent, reusable components
- **Clear Abstractions**: Easy to understand and modify
- **Version Control**: ML models and configurations are versioned
- **Documentation**: Self-documenting code with clear patterns

### Business Benefits
- **Faster Delivery**: Comprehensive automation reduces manual testing
- **Higher Quality**: ML-powered visual validation catches regressions
- **Cost Effective**: Reusable framework reduces development overhead
- **Risk Mitigation**: Multi-layer testing catches issues early

## Conclusion

This architectural framework provides a comprehensive, scalable solution for modern web application testing. By combining traditional UI testing with API validation, infrastructure testing, and ML-powered visual validation, teams can achieve unprecedented test coverage while maintaining clean, maintainable code.

The site-centric facade pattern ensures that all testing capabilities are easily accessible through a unified interface, while the clean architecture principles ensure long-term maintainability and extensibility. The framework is designed to grow with your testing needs, from simple UI tests to complex integration scenarios involving multiple systems and services.

