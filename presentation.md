# Technical Deep Dive: "Advanced Testing Framework Architecture - Patterns, Implementation, and ML Integration"

## Slide 1: Framework Architecture & Design Patterns
**Title:** "Clean Architecture Meets Testing"

**Script:**
"Let's dive into the technical architecture. This framework implements clean architecture principles with a twist - the Site acts as an Application Service layer, orchestrating multiple domains.

We have four primary layers: the Test layer using Cucumber for BDD, the Framework layer with our core abstractions, the Integration layer handling external systems, and the Infrastructure layer managing resources.

*click through architecture*

The key insight is the Site Facade pattern - instead of coupling tests directly to pages or services, everything flows through the Site. This gives us dependency inversion, makes testing easier, and provides a clean extension point for cross-cutting concerns like logging, metrics, and ML validation.

Notice how each layer only depends downward, and we use interfaces extensively. This makes the framework incredibly testable and allows us to swap implementations - crucial for the ML components where we might want different detection strategies."

**Key Visual:** Layered architecture diagram with dependency arrows and interface boundaries

```mermaid
graph TB
subgraph "Test Layer (BDD)"
A[Feature Files<br/>*.feature] --> B[Step Definitions<br/>TypeScript]
B --> C[Cucumber World<br/>Test Context]
end

    subgraph "Framework Layer (Core Abstractions)"
        D[Site Facade<br/>Application Service] --> E[Pages<br/>UI Domain]
        D --> F[Flows<br/>Business Logic]
        D --> G[Services<br/>API Domain]
        D --> H[Elements<br/>UI Components]
        
        subgraph "ML Domain"
            I[Trainers Facade]
            J[Detectors Facade] 
            K[Models Facade]
        end
        
        D --> I
        D --> J
        D --> K
    end
    
    subgraph "Integration Layer (External Systems)"
        L[Tools Facade] --> M[Database Tools<br/>MySQL, Postgres, Redis]
        L --> N[Messaging Tools<br/>AMQP, Kafka, SQS]
        L --> O[Cloud Services<br/>AWS, Azure, GCP]
        L --> P[SSH Tools<br/>Remote Systems]
    end
    
    subgraph "Infrastructure Layer (Resources)"
        Q[Browser Management<br/>Playwright]
        R[Connection Pools<br/>Database Connections]
        S[Model Storage<br/>Trained Models]
        T[Configuration<br/>Environment Settings]
    end
    
    %% Dependencies flow downward only
    C --> D
    E --> Q
    F --> E
    G --> Q
    H --> Q
    I --> S
    J --> S
    K --> S
    M --> R
    N --> R
    O --> R
    P --> R
    D --> T
    L --> T
    
    %% Styling
    classDef testLayer fill:#e3f2fd,stroke:#1976d2,stroke-width:2px
    classDef frameworkLayer fill:#f3e5f5,stroke:#7b1fa2,stroke-width:2px
    classDef integrationLayer fill:#fff3e0,stroke:#f57c00,stroke-width:2px
    classDef infrastructureLayer fill:#e8f5e8,stroke:#388e3c,stroke-width:2px
    classDef mlDomain fill:#fce4ec,stroke:#c2185b,stroke-width:2px
    
    class A,B,C testLayer
    class D,E,F,G,H frameworkLayer
    class I,J,K mlDomain
    class L,M,N,O,P integrationLayer
    class Q,R,S,T infrastructureLayer
```

---

## Slide 2: The Site Facade Pattern Deep Dive
**Title:** "Site as Application Service"

**Script:**
"The Site facade is more than just a convenience wrapper - it's implementing the Application Service pattern from DDD. Let me show you the implementation.

*walk through code*

```typescript
export abstract class BaseSite {
  // Lazy-loaded facades for different domains
  get trainers(): TrainersFacade { /* factory pattern */ }
  get detectors(): DetectorsFacade { /* factory pattern */ }
  get models(): ModelsFacade { /* factory pattern */ }
  
  // Orchestration methods that coordinate multiple domains
  async establishPageBaseline(pageName: string): Promise<void> {
    const page = this.getPage(pageName);
    await page.visit();
    await this.trainers.trainCurrentPage(`${pageName}_baseline`);
  }
}
```

The Site coordinates between UI domain objects (Pages, Elements), Service domain objects (API clients), Infrastructure domain objects (Database tools), and ML domain objects (Models, Detectors).

Each facade uses the Factory pattern for lazy initialization and Proxy pattern for request interception. This lets us add cross-cutting concerns like caching, retry logic, and monitoring without changing the client code."

**Key Visual:** UML class diagram showing Site relationships and design patterns used

```mermaid
classDiagram
    %% Core Site Facade
    class BaseSite {
        <<Abstract>>
        #page: Page
        #baseUrl: string
        #pages: Map~string, BasePage~
        #flows: Map~string, BaseFlow~
        #_trainers?: TrainersFacade
        #_detectors?: DetectorsFacade
        #_models?: ModelsFacade
        #_services?: ServicesFacade
        #_tools?: ToolsFacade
        +getPage~T~(name: string) T
        +getFlow~T~(name: string) T
        +get trainers() TrainersFacade
        +get detectors() DetectorsFacade
        +get models() ModelsFacade
        +get services() ServicesFacade
        +get tools() ToolsFacade
        +establishPageBaseline(pageName: string) Promise~void~
        +validatePageAgainstBaseline(pageName: string) Promise~ValidationResult~
        #createTrainersFacade() TrainersFacade
        #createDetectorsFacade() DetectorsFacade
        #createModelsFacade() ModelsFacade
    }

    %% Concrete Site Implementation
    class FooSite {
        +get homePage() HomePage
        +get productPage() ProductPage
        +get checkoutPage() CheckoutPage
        +get loginFlow() LoginFlow
        +get searchFlow() SearchFlow
        +get checkoutFlow() CheckoutFlow
        #initializePages() void
        #initializeFlows() void
    }

    %% UI Domain Objects
    class BasePage {
        <<Abstract>>
        #page: Page
        #site: BaseSite
        #elements: Map~string, BaseElement~
        #filters: Map~string, BaseFilter~
        +visit() Promise~void~
        +waitForLoad() Promise~void~
        +getElement~T~(name: string) T
        +captureForTraining(label: string) Promise~TrainingData~
        +validateWithML(modelLabel: string) Promise~ValidationResult~
        #registerElement~T~(name: string, elementClass: Class~T~, selector: string) void
    }

    class HomePage {
        +containerSelector: string
        +path: string
        +get searchInput() InputElement
        +get loginButton() ButtonElement
        +get heroSection() HeroPartial
        +performSearch(query: string) Promise~void~
        #initializeElements() void
    }

    class ProductPage {
        +containerSelector: string
        +path: string
        +get addToCartButton() ButtonElement
        +get productGallery() ProductGalleryPartial
        +get priceDisplay() TextElement
        +addToCart() Promise~void~
        +getProductTitle() Promise~string~
        #initializeElements() void
    }

    class CheckoutPage {
        +containerSelector: string
        +path: string
        +get paymentForm() FormElement
        +get submitButton() ButtonElement
        +get orderSummary() OrderSummaryPartial
        +submitPayment(paymentData: PaymentData) Promise~void~
        #initializeElements() void
    }

    %% Flow Domain Objects
    class BaseFlow {
        <<Abstract>>
        #site: BaseSite
        +execute(params?: Record~string, any~) Promise~void~
        #getPage~T~(pageName: string) T
        #getFlow~T~(flowName: string) T
    }

    class LoginFlow {
        +execute(params: LoginParams) Promise~void~
        -navigateToLogin() Promise~void~
        -fillCredentials(username: string, password: string) Promise~void~
        -submitForm() Promise~void~
    }

    class SearchFlow {
        +execute(params: SearchParams) Promise~void~
        -performSearch(query: string) Promise~void~
        -applyFilters(filters: Record~string, any~) Promise~void~
        -waitForResults() Promise~void~
    }

    class CheckoutFlow {
        +execute(params: CheckoutParams) Promise~void~
        -addProductToCart(productId: string) Promise~void~
        -proceedToCheckout() Promise~void~
        -fillShippingInfo(info: ShippingInfo) Promise~void~
        -processPayment(payment: PaymentData) Promise~void~
    }

    %% Service Domain Objects
    class BaseService {
        <<Abstract>>
        #baseUrl: string
        #page: Page
        #authToken: string
        #mockResponses: Map~string, MockResponse~
        +makeRequest~T~(endpoint: string, options: RequestOptions) Promise~T~
        +enableMocking() void
        +addMockResponse(endpoint: string, response: any) void
        #processMockResponse(mock: MockResponse) any
    }

    class UserService {
        +createUser(userData: UserData) Promise~User~
        +getUserById(id: string) Promise~User~
        +updateUser(id: string, data: Partial~UserData~) Promise~User~
        +deleteUser(id: string) Promise~void~
        +authenticateUser(credentials: LoginCredentials) Promise~AuthToken~
    }

    class ProductService {
        +createProduct(data: ProductData) Promise~Product~
        +getProductById(id: string) Promise~Product~
        +searchProducts(params: SearchParams) Promise~ProductList~
        +updateStock(id: string, quantity: number) Promise~Product~
        +getProductReviews(id: string) Promise~Review[]~
    }

    class OrderService {
        +createOrder(orderData: OrderData) Promise~Order~
        +getOrderById(id: string) Promise~Order~
        +updateOrderStatus(id: string, status: OrderStatus) Promise~Order~
        +processPayment(orderId: string, payment: PaymentData) Promise~PaymentResult~
        +getOrderHistory(userId: string) Promise~Order[]~
    }

    %% Facade Classes with Factory Pattern
    class ServicesFacade {
        #site: BaseSite
        #_userService?: UserService
        #_productService?: ProductService
        #_orderService?: OrderService
        +get userService() UserService
        +get productService() ProductService
        +get orderService() OrderService
        #createUserService() UserService
        #createProductService() ProductService
        #createOrderService() OrderService
    }

    class TrainersFacade {
        #site: BaseSite
        #_screenshotTrainer?: ScreenshotTrainer
        #_elementTrainer?: ElementTrainer
        #_pageTrainer?: PageTrainer
        +get screenshotTrainer() ScreenshotTrainer
        +get elementTrainer() ElementTrainer
        +get pageTrainer() PageTrainer
        +trainCurrentPage(label: string) Promise~TrainingResult~
        +trainCurrentElement(selector: string, label: string) Promise~TrainingResult~
    }

    class DetectorsFacade {
        #site: BaseSite
        #_anomalyDetector?: AnomalyDetector
        #_regressionDetector?: RegressionDetector
        #_layoutDetector?: LayoutDetector
        +get anomalyDetector() AnomalyDetector
        +get regressionDetector() RegressionDetector
        +get layoutDetector() LayoutDetector
        +validateCurrentPage(modelLabel: string) Promise~ValidationResult~
        +runFullValidation(modelLabel: string) Promise~FullValidationResult~
    }

    %% Relationships
    BaseSite <|-- FooSite
    BasePage <|-- HomePage
    BasePage <|-- ProductPage
    BasePage <|-- CheckoutPage
    BaseFlow <|-- LoginFlow
    BaseFlow <|-- SearchFlow
    BaseFlow <|-- CheckoutFlow
    BaseService <|-- UserService
    BaseService <|-- ProductService
    BaseService <|-- OrderService

    %% Composition relationships (Site owns facades)
    BaseSite *-- ServicesFacade : "creates via factory"
    BaseSite *-- TrainersFacade : "creates via factory"
    BaseSite *-- DetectorsFacade : "creates via factory"
    
    %% Facade relationships (Facades own services)
    ServicesFacade *-- UserService : "lazy creates"
    ServicesFacade *-- ProductService : "lazy creates"
    ServicesFacade *-- OrderService : "lazy creates"

    %% Site uses domain objects
    FooSite --> HomePage : "manages"
    FooSite --> ProductPage : "manages"
    FooSite --> CheckoutPage : "manages"
    FooSite --> LoginFlow : "manages"
    FooSite --> SearchFlow : "manages"
    FooSite --> CheckoutFlow : "manages"

    %% Design Pattern Annotations
    note for BaseSite "Factory Pattern:\nLazy facade creation\n\nApplication Service:\nOrchestrates domains"
    note for ServicesFacade "Facade Pattern:\nUnified API access\n\nProxy Pattern:\nRequest interception"
    note for BaseService "Strategy Pattern:\nMock vs Real requests\n\nAdapter Pattern:\nExternal API wrapper"
    note for BaseFlow "Template Method:\nCommon flow structure\n\nComposite Pattern:\nNested flow execution"
```
```markdown
Key Design Patterns Highlighted:
🏭 Factory Pattern: BaseSite uses factory methods to create facades lazily

createTrainersFacade(), createDetectorsFacade(), createModelsFacade()

🎭 Facade Pattern: Each facade provides simplified access to complex subsystems

ServicesFacade unifies UserService, ProductService, OrderService
TrainersFacade coordinates different training strategies
DetectorsFacade orchestrates multiple detection algorithms

🔄 Strategy Pattern: BaseService switches between real and mock implementations

Mock responses can be injected without changing client code

🔌 Adapter Pattern: Services wrap external APIs in domain-specific interfaces

UserService, ProductService adapt REST APIs to domain methods

📋 Template Method: BaseFlow defines common execution structure

LoginFlow, SearchFlow, CheckoutFlow implement specific steps

Domain Object Examples:
UI Domain (3 examples):

HomePage: Landing page with search and navigation
ProductPage: Product details with gallery and purchase options
CheckoutPage: Payment and order completion

Flow Domain (3 examples):

LoginFlow: Authentication workflow
SearchFlow: Product search and filtering
CheckoutFlow: End-to-end purchase process

Service Domain (3 examples):

UserService: User management and authentication
ProductService: Product catalog and inventory
OrderService: Order processing and payment

The diagram shows how the Site Facade acts as an Application Service, coordinating between domains while maintaining clean separation. The composition relationships (filled diamonds) show ownership, while the inheritance arrows show the abstract base classes that define contracts.
This visual perfectly supports your talking points about:

Site as Application Service orchestrating multiple domains
Factory pattern for lazy facade initialization
Clean domain separation with concrete examples
Design patterns working together to create a cohesive architecture
```

---

## Slide 3: Element Composition & Registry Pattern
**Title:** "Type-Safe Element Architecture"

**Script:**
"Let's look at how we handle UI elements. Traditional page objects suffer from tight coupling and poor reusability. We solve this with a Registry pattern and composition.

*show code example*

```typescript
export abstract class BasePage {
  protected elements: Map<string, BaseElement> = new Map();
  
  protected registerElement<T extends BaseElement>(
    name: string,
    elementClass: new (page: Page, selector: string) => T,
    selector: string,
  ): void {
    const element = new elementClass(this.page, selector);
    this.elements.set(name, element);
  }
  
  getElement<T extends BaseElement>(name: string): T {
    // Type-safe element retrieval with runtime validation
  }
}
```

This gives us several benefits: elements are lazy-loaded, we get full TypeScript intellisense, elements can be reused across pages, and we can inject different element implementations for testing.

The BaseElement class implements Command pattern for actions and Query pattern for state retrieval. Each element can also capture its own training data for ML, creating a tight integration between UI testing and visual validation."

**Key Visual:** Element inheritance hierarchy and registration flow diagram

---

## Slide 4: Service Layer & Mock Integration
**Title:** "API Testing with Intelligent Mocking"

**Script:**
"The service layer demonstrates the Adapter pattern - we wrap external APIs in domain-specific interfaces. But the interesting part is our mocking strategy.

*demonstrate code*

```typescript
export class BaseService {
  private mockResponses: Map<string, MockResponse> = new Map();
  
  async makeRequest<T>(endpoint: string, options: RequestOptions): Promise<T> {
    if (this.mockingEnabled) {
      const mockResponse = this.mockResponses.get(this.buildKey(endpoint, options.method));
      if (mockResponse) return this.processMockResponse(mockResponse);
    }
    return this.executeRealRequest(endpoint, options);
  }
}
```

We use the Strategy pattern to switch between real and mock implementations. The MockResponseBuilder uses a fluent interface and Builder pattern to create complex mock scenarios.

The key innovation is contextual mocking - mocks can be enabled per test, per environment, or even per request. This lets us test error scenarios, simulate slow networks, or bypass external dependencies without changing test code."

**Key Visual:** Service architecture diagram showing mock strategy switching and request flow

```mermaid
flowchart TB
    subgraph "Test Layer"
        T1[Test: Create User]
        T2[Test: Get Product]  
        T3[Test: Process Order]
    end

    subgraph "Site Facade Layer"
        SF[Site Facade] --> SVC[Services Facade]
        SVC --> US[User Service]
        SVC --> PS[Product Service]
        SVC --> OS[Order Service]
    end

    subgraph "Service Strategy Layer"
        subgraph "BaseService Request Processing"
            direction TB
            REQ[makeRequest~T~] --> MOCK_CHECK{Mocking\nEnabled?}
            MOCK_CHECK -->|Yes| MOCK_LOOKUP[Check Mock Registry]
            MOCK_CHECK -->|No| REAL_REQ[Execute Real Request]
            
            MOCK_LOOKUP --> MOCK_FOUND{Mock\nFound?}
            MOCK_FOUND -->|Yes| MOCK_PROC[Process Mock Response]
            MOCK_FOUND -->|No| REAL_REQ
            
            MOCK_PROC --> DELAY{Has\nDelay?}
            DELAY -->|Yes| WAIT[await delay]
            DELAY -->|No| ERROR_CHECK{Should\nThrow?}
            WAIT --> ERROR_CHECK
            
            ERROR_CHECK -->|Yes| THROW[throw MockError]
            ERROR_CHECK -->|No| RETURN[return MockData]
            
            REAL_REQ --> HTTP[HTTP Client]
            HTTP --> AUTH[Add Authentication]
            AUTH --> RETRY[Retry Logic]
            RETRY --> RESP[Process Response]
        end
    end

    subgraph "Mock Configuration (Builder Pattern)"
        direction LR
        MB[MockResponseBuilder] --> GET[.get~endpoint~]
        MB --> POST[.post~endpoint~]
        MB --> PUT[.put~endpoint~]
        
        GET --> RET[.returns~data~]
        POST --> RET
        PUT --> RET
        
        RET --> WITH_DELAY[.withDelay~ms~]
        RET --> THROWS[.throwsError~error~]
        RET --> APPLY[.applyTo~service~]
        
        WITH_DELAY --> APPLY
        THROWS --> APPLY
    end

    subgraph "Mock Registry (Strategy Pattern)"
        direction TB
        MR[Mock Registry<br/>Map~string, MockResponse~] 
        MR --> KEY1["GET:/api/users → MockUser[]"]
        MR --> KEY2["POST:/api/products → 201 Created"]
        MR --> KEY3["PUT:/api/orders → PaymentError"]
    end

    subgraph "External Systems"
        direction TB
        API1[User Management API<br/>POST /api/users<br/>GET /api/users/:id]
        API2[Product Catalog API<br/>GET /api/products<br/>POST /api/products]
        API3[Payment Gateway<br/>POST /api/payments<br/>GET /api/orders]
    end

    subgraph "Contextual Mock Examples"
        direction TB
        EX1[Environment-based:<br/>staging = real APIs<br/>local = mocks]
        EX2[Test-specific:<br/>happy path = mocks<br/>error scenarios = mocks]
        EX3[Feature-based:<br/>payment = real<br/>notifications = mock]
    end

    %% Flow connections
    T1 --> SF
    T2 --> SF  
    T3 --> SF

    US --> REQ
    PS --> REQ
    OS --> REQ

    %% Mock configuration flow
    MB --> MR
    APPLY --> MR

    %% Real request flow
    HTTP --> API1
    HTTP --> API2
    HTTP --> API3

    %% Mock data flow
    MOCK_LOOKUP --> MR
    RETURN --> T1
    RETURN --> T2
    THROW --> T3

    %% Response flow back to tests
    RESP --> T1
    RESP --> T2
    RESP --> T3

    %% Service method examples
    US --> |"createUser(data)"| REQ
    PS --> |"getProduct(id)"| REQ
    OS --> |"processPayment(order)"| REQ

    %% Example mock configurations
    EX1 -.-> MOCK_CHECK
    EX2 -.-> MOCK_CHECK
    EX3 -.-> MOCK_CHECK

    %% Styling
    classDef testLayer fill:#e3f2fd,stroke:#1976d2,stroke-width:2px
    classDef siteLayer fill:#f3e5f5,stroke:#7b1fa2,stroke-width:2px
    classDef serviceLayer fill:#fff3e0,stroke:#f57c00,stroke-width:2px
    classDef mockLayer fill:#e8f5e8,stroke:#388e3c,stroke-width:2px
    classDef apiLayer fill:#ffebee,stroke:#d32f2f,stroke-width:2px
    classDef builderLayer fill:#f1f8e9,stroke:#689f38,stroke-width:2px
    classDef exampleLayer fill:#fce4ec,stroke:#c2185b,stroke-width:2px
    classDef decision fill:#fff59d,stroke:#f9a825,stroke-width:2px
    classDef process fill:#e1f5fe,stroke:#0277bd,stroke-width:2px

    class T1,T2,T3 testLayer
    class SF,SVC,US,PS,OS siteLayer
    class REQ,REAL_REQ,HTTP,AUTH,RETRY,RESP process
    class MOCK_CHECK,MOCK_FOUND,DELAY,ERROR_CHECK decision
    class MOCK_LOOKUP,MOCK_PROC,WAIT,THROW,RETURN mockLayer
    class MB,GET,POST,PUT,RET,WITH_DELAY,THROWS,APPLY builderLayer
    class MR,KEY1,KEY2,KEY3 mockLayer
    class API1,API2,API3 apiLayer
    class EX1,EX2,EX3 exampleLayer
```

```markdown
Key Architectural Components:
🔵 Test Layer: Shows concrete test scenarios that trigger different service calls
🟣 Site Facade Layer: Demonstrates how services are accessed through the unified facade
🟡 Service Strategy Layer: The heart of the diagram showing the decision tree for mock vs. real requests
🟢 Mock Configuration: Builder pattern for creating complex mock scenarios
🔴 External Systems: Real APIs that services adapt and wrap
Core Patterns Demonstrated:

Strategy Pattern: The makeRequest method switches between mock and real implementations based on configuration
Builder Pattern: MockResponseBuilder provides fluent API for creating complex mock scenarios:
typescriptMockResponseBuilder
  .post('/api/users')
  .withDelay(500)
  .throwsError(new ValidationError())
  .applyTo(userService)

Registry Pattern: Mock responses are stored in a keyed registry for fast lookup
Template Method: The request processing flow follows the same pattern regardless of strategy

Request Flow Examples:
The diagram shows three different request paths:

Happy Path Mock: Returns mock data with optional delay
Error Scenario Mock: Throws configured errors for testing failure cases
Real API Call: Goes through authentication, retry logic, and real HTTP calls

Contextual Mocking Examples:
The diagram includes real-world mocking strategies:

Environment-based: Different behavior per environment
Test-specific: Error scenarios use mocks, integration tests use real APIs
Feature-based: Some services mocked, others real within the same test
```

---

## Slide 5: ML Pipeline Architecture
**Title:** "Machine Learning Integration Patterns"

**Script:**
"Now for the ML components. We implement a Pipeline pattern with three main stages: Training, Detection, and Model Management.

*walk through pipeline*

The training pipeline uses Template Method pattern:
1. Data Collection (screenshot capture with metadata)
2. Preprocessing (image normalization, augmentation)
3. Model Training (CNN, autoencoder, or siamese networks)
4. Validation (cross-validation with holdout sets)
5. Deployment (model versioning and storage)

```typescript
export abstract class BaseDetector {
  async executeDetection(
    imageCapture: () => Promise<Buffer>,
    modelLabel: string,
    options?: ValidationOptions
  ): Promise<ValidationResult> {
    const imageData = await imageCapture();
    const processedImage = await this.preprocessImage(imageData);
    const result = await this.detect(processedImage, modelLabel);
    return await this.postprocessResults(result, options);
  }
}
```

Each detector implements the Strategy pattern - we can swap between anomaly detection, regression testing, or layout validation without changing the client code."

**Key Visual:** ML pipeline flowchart with pattern annotations

```mermaid
flowchart TD
    subgraph "Training Pipeline (Template Method Pattern)"
        direction TB
        
        subgraph "Data Collection Stage"
            DC1[Screenshot Capture<br/>📸 Page/Element Screenshots]
            DC2[Metadata Collection<br/>📋 URL, Browser, Viewport]
            DC3[Label Assignment<br/>🏷️ 'homepage_baseline', 'product_gallery']
            DC1 --> DC2 --> DC3
        end
        
        subgraph "Preprocessing Stage"
            PP1[Image Normalization<br/>🔧 Resize to 224x224]
            PP2[Data Augmentation<br/>🔄 Rotation, Brightness, Contrast]
            PP3[Feature Extraction<br/>🎯 Edge Detection, Color Histograms]
            DC3 --> PP1 --> PP2 --> PP3
        end
        
        subgraph "Model Training Stage"
            MT1[Architecture Selection<br/>🏗️ CNN, Autoencoder, Siamese]
            MT2[Hyperparameter Tuning<br/>⚙️ Learning Rate, Batch Size]
            MT3[Training Loop<br/>🔁 Forward/Backward Pass]
            MT4[Validation<br/>✅ Cross-validation, Holdout]
            PP3 --> MT1 --> MT2 --> MT3 --> MT4
        end
        
        subgraph "Model Deployment Stage"
            MD1[Performance Evaluation<br/>📊 Accuracy, F1-Score, AUC]
            MD2[Model Versioning<br/>🔢 Semantic Versioning]
            MD3[Model Registry<br/>💾 Storage & Metadata]
            MT4 --> MD1 --> MD2 --> MD3
        end
    end

    subgraph "Detection Pipeline (Strategy Pattern)"
        direction TB
        
        subgraph "Image Capture"
            IC1[Current Page Screenshot<br/>📷 Playwright Capture]
            IC2[Preprocessing<br/>🔄 Same as Training Pipeline]
            IC1 --> IC2
        end
        
        subgraph "Model Loading & Inference"
            ML1[Model Selection<br/>🎯 Based on Detection Type]
            ML2[Model Loading<br/>💾 From Registry]
            ML3[Inference Execution<br/>🧠 Forward Pass]
            IC2 --> ML1 --> ML2 --> ML3
        end
        
        subgraph "Result Analysis"
            RA1[Confidence Scoring<br/>📈 0.0 - 1.0 Range]
            RA2[Anomaly Detection<br/>🔍 Threshold Comparison]
            RA3[Result Formatting<br/>📋 ValidationResult Object]
            ML3 --> RA1 --> RA2 --> RA3
        end
    end

    subgraph "Detector Implementations (Strategy Pattern)"
        direction LR
        
        subgraph "Anomaly Detector"
            AD1[Autoencoder Model<br/>🔄 Reconstruction Error]
            AD2[Threshold: 0.85<br/>📊 Configurable]
            AD3[Use Case:<br/>🎯 Unknown UI Changes]
        end
        
        subgraph "Regression Detector"
            RD1[Siamese Network<br/>👯 Similarity Learning]
            RD2[Threshold: 0.95<br/>📊 High Precision]
            RD3[Use Case:<br/>🎯 Visual Regression Testing]
        end
        
        subgraph "Layout Detector"
            LD1[Computer Vision<br/>👁️ Element Detection]
            LD2[Spatial Analysis<br/>📐 Position Validation]
            LD3[Use Case:<br/>🎯 Responsive Design]
        end
    end

    subgraph "Pattern Implementations"
        direction TB
        
        subgraph "Abstract Factory"
            AF1[DetectorFactory<br/>🏭 Creates Detectors]
            AF2[ModelFactory<br/>🏭 Creates Models]
            AF3[TrainerFactory<br/>🏭 Creates Trainers]
        end
        
        subgraph "Observer Pattern"
            OB1[Training Progress<br/>📊 Progress Updates]
            OB2[Model Performance<br/>📈 Metrics Tracking]
            OB3[Detection Events<br/>🚨 Anomaly Alerts]
        end
        
        subgraph "Command Pattern"
            CMD1[Train Command<br/>⚡ Encapsulated Training]
            CMD2[Detect Command<br/>⚡ Encapsulated Detection]
            CMD3[Validate Command<br/>⚡ Encapsulated Validation]
        end
    end

    subgraph "Model Storage (Repository Pattern)"
        direction LR
        MS1[Local Storage<br/>💿 ./ml-models/]
        MS2[Cloud Storage<br/>☁️ S3, Azure Blob]
        MS3[Model Registry<br/>🗃️ MLflow, Weights & Biases]
        
        MS1 -.-> MS2
        MS2 -.-> MS3
    end

    subgraph "Configuration (Strategy Pattern)"
        direction TB
        CF1[Development Config<br/>🛠️ Fast Training, Low Accuracy]
        CF2[Staging Config<br/>🧪 Balanced Performance]
        CF3[Production Config<br/>🚀 High Accuracy, Optimized]
    end

    %% Pipeline Flow Connections
    MD3 --> ML1
    RA3 --> |ValidationResult| USER[Test Execution]

    %% Strategy Pattern Connections
    ML1 --> AD1
    ML1 --> RD1  
    ML1 --> LD1

    %% Factory Pattern Connections
    AF1 --> AD1
    AF1 --> RD1
    AF1 --> LD1
    AF2 --> MT1
    AF3 --> DC1

    %% Observer Pattern Connections
    MT3 -.-> OB1
    MD1 -.-> OB2
    RA2 -.-> OB3

    %% Command Pattern Connections
    CMD1 --> DC1
    CMD2 --> IC1
    CMD3 --> RA3

    %% Repository Pattern Connections
    MD3 --> MS1
    ML2 --> MS1

    %% Configuration Connections
    CF1 -.-> MT2
    CF2 -.-> MT2
    CF3 -.-> MT2

    %% Styling
    classDef training fill:#e8f5e8,stroke:#2e7d32,stroke-width:2px
    classDef detection fill:#e3f2fd,stroke:#1565c0,stroke-width:2px
    classDef strategy fill:#fff3e0,stroke:#ef6c00,stroke-width:2px
    classDef patterns fill:#f3e5f5,stroke:#7b1fa2,stroke-width:2px
    classDef storage fill:#fce4ec,stroke:#c2185b,stroke-width:2px
    classDef config fill:#fff8e1,stroke:#f57f17,stroke-width:2px
    classDef stage fill:#e0f2f1,stroke:#00695c,stroke-width:1px
    classDef user fill:#ffebee,stroke:#d32f2f,stroke-width:2px

    %% Apply styles to training pipeline
    class DC1,DC2,DC3,PP1,PP2,PP3,MT1,MT2,MT3,MT4,MD1,MD2,MD3 training

    %% Apply styles to detection pipeline  
    class IC1,IC2,ML1,ML2,ML3,RA1,RA2,RA3 detection

    %% Apply styles to strategy implementations
    class AD1,AD2,AD3,RD1,RD2,RD3,LD1,LD2,LD3 strategy

    %% Apply styles to patterns
    class AF1,AF2,AF3,OB1,OB2,OB3,CMD1,CMD2,CMD3 patterns

    %% Apply styles to storage
    class MS1,MS2,MS3 storage

    %% Apply styles to config
    class CF1,CF2,CF3 config

    %% Apply styles to user
    class USER user

    %% Pattern Annotations
    note1[Template Method:<br/>Training pipeline stages<br/>are fixed, implementations vary]
    note2[Strategy Pattern:<br/>Detector algorithms<br/>are interchangeable]
    note3[Factory Pattern:<br/>Creates appropriate<br/>detectors/models/trainers]
    note4[Observer Pattern:<br/>Progress monitoring<br/>and event notifications]
    note5[Command Pattern:<br/>Encapsulates ML<br/>operations for queuing]
    note6[Repository Pattern:<br/>Abstracts model<br/>storage mechanisms]

    %% Position notes
    note1 -.-> DC1
    note2 -.-> ML1  
    note3 -.-> AF1
    note4 -.-> OB1
    note5 -.-> CMD1
    note6 -.-> MS1
```
```markdown
Key Pipeline Components:
🟢 Training Pipeline (Template Method Pattern):

Data Collection: Screenshot capture, metadata, labeling
Preprocessing: Normalization, augmentation, feature extraction
Model Training: Architecture selection, hyperparameter tuning, training loop
Deployment: Performance evaluation, versioning, registry storage

🔵 Detection Pipeline (Strategy Pattern):

Image Capture: Current page screenshots with preprocessing
Model Loading: Dynamic model selection and loading from registry
Result Analysis: Confidence scoring, anomaly detection, result formatting

🟡 Detector Strategies: Three concrete implementations:

Anomaly Detector: Autoencoder with reconstruction error
Regression Detector: Siamese networks for similarity learning
Layout Detector: Computer vision for spatial analysis

Design Patterns Highlighted:

Template Method: Training pipeline has fixed stages but variable implementations
Strategy Pattern: Detector algorithms are interchangeable at runtime
Abstract Factory: Creates appropriate detectors, models, and trainers
Observer Pattern: Progress monitoring and event notifications
Command Pattern: Encapsulates ML operations for queuing and undo
Repository Pattern: Abstracts model storage (local, cloud, registry)

Technical Implementation Details:

Model Architectures: CNN, Autoencoder, Siamese networks
Storage Options: Local files, cloud storage, ML registries
Configuration Strategy: Environment-specific ML parameters
Performance Metrics: Accuracy, F1-Score, AUC tracking

Pipeline Flow:
The diagram shows how:

Training data flows through preprocessing to create models
Models are stored in the registry with versioning
Detection loads appropriate models based on strategy
Results flow back to test execution with rich validation data

The pattern annotations (connected with dotted lines) explain why each design pattern was chosen and how it contributes to the overall architecture flexibility and maintainability.
This visual perfectly supports your talking points about:

Template Method providing consistent training workflow
Strategy pattern enabling algorithm flexibility
Factory patterns for clean object creation
Observer pattern for monitoring and progress tracking
How ML engineering practices are built into the framework architecture

```
---

## Slide 6: Model Management & Versioning
**Title:** "MLOps Patterns in Testing"

**Script:**
"Model management uses Repository pattern with versioning. Here's the interesting part - we apply software engineering practices to ML models.

*show model lifecycle*

```typescript
export class ModelsFacade {
  async saveModel(label: string, modelData: any, metadata?: Record<string, any>): Promise<string> {
    const existingModels = await this.listModels({ label });
    const newVersion = this.calculateNextVersion(existingModels);
    
    // Semantic versioning for models
    return this.modelRepository.save(label, newVersion, modelData, metadata);
  }
  
  async deployModel(label: string, version: string, environment: string): Promise<DeploymentResult> {
    // Blue-green deployment for models
    const deployment = await this.createDeployment(label, version, environment);
    return this.promoteDeployment(deployment);
  }
}
```

We implement semantic versioning, blue-green deployments, and rollback capabilities. Models have metadata, performance metrics, and dependency tracking. This brings MLOps practices directly into the testing framework.

The Repository pattern abstracts storage - models can be stored locally, in cloud storage, or in model registries like MLflow."

**Key Visual:** Model lifecycle diagram with versioning and deployment strategies

```mermaid
flowchart TD
    subgraph "Development Lifecycle (Repository Pattern)"
        direction TB
        
        subgraph "Model Creation"
            MC1[Initial Training<br/>🧠 homepage_baseline v1.0.0]
            MC2[Data Collection<br/>📊 100+ Screenshots]
            MC3[Training Metrics<br/>📈 Accuracy: 0.89, Loss: 0.12]
            MC1 --> MC2 --> MC3
        end
        
        subgraph "Iterative Improvement"
            II1[Data Augmentation<br/>🔄 +200 Screenshots]
            II2[Hyperparameter Tuning<br/>⚙️ Learning Rate: 0.001 → 0.0005]
            II3[Retraining<br/>🔁 homepage_baseline v1.1.0]
            II4[Performance Gain<br/>📊 Accuracy: 0.89 → 0.94]
            MC3 --> II1 --> II2 --> II3 --> II4
        end
        
        subgraph "Breaking Changes"
            BC1[Architecture Change<br/>🏗️ CNN → Autoencoder]
            BC2[New Training Data<br/>📈 Different Feature Set]
            BC3[Major Version<br/>🚀 homepage_baseline v2.0.0]
            II4 --> BC1 --> BC2 --> BC3
        end
    end

    subgraph "Semantic Versioning Strategy"
        direction LR
        
        subgraph "Version Format"
            VF1[MAJOR.MINOR.PATCH<br/>📋 v2.1.3]
            VF2[MAJOR: Breaking Changes<br/>💥 Architecture, API]
            VF3[MINOR: New Features<br/>✨ Better Accuracy]
            VF4[PATCH: Bug Fixes<br/>🔧 Training Issues]
            VF1 --> VF2 --> VF3 --> VF4
        end
        
        subgraph "Version Examples"
            VE1[v1.0.0 → v1.0.1<br/>🔧 Fixed training bug]
            VE2[v1.0.1 → v1.1.0<br/>✨ Improved accuracy]
            VE3[v1.1.0 → v2.0.0<br/>💥 New architecture]
        end
    end

    subgraph "Model Registry (Repository Pattern)"
        direction TB
        
        subgraph "Metadata Storage"
            MS1[Model Information<br/>📋 Label, Version, Created Date]
            MS2[Performance Metrics<br/>📊 Accuracy, Precision, Recall]
            MS3[Training Configuration<br/>⚙️ Architecture, Hyperparams]
            MS4[Dependencies<br/>🔗 Framework Version, Data Version]
            MS1 --> MS2 --> MS3 --> MS4
        end
        
        subgraph "Binary Storage"
            BS1[Model Weights<br/>💾 .h5, .pb, .onnx]
            BS2[Preprocessing Config<br/>🔄 Normalization Parameters]
            BS3[Inference Metadata<br/>🎯 Input/Output Shapes]
        end
        
        subgraph "Registry Examples"
            REG1[homepage_baseline<br/>v1.0.0, v1.1.0, v2.0.0]
            REG2[product_gallery<br/>v1.0.0, v1.2.1]
            REG3[checkout_flow<br/>v2.1.0, v2.1.1]
        end
    end

    subgraph "Deployment Strategies"
        direction TB
        
        subgraph "Blue-Green Deployment"
            BG1[Blue Environment<br/>🔵 Current: v1.1.0]
            BG2[Green Environment<br/>🟢 New: v2.0.0]
            BG3[Traffic Switch<br/>🔄 Gradual Migration]
            BG4[Rollback Ready<br/>⏪ Keep Blue Active]
            BG1 --> BG2 --> BG3 --> BG4
        end
        
        subgraph "Canary Deployment"
            CD1[Baseline Traffic<br/>📊 90% → v1.1.0]
            CD2[Canary Traffic<br/>🐤 10% → v2.0.0]
            CD3[Monitor Metrics<br/>📈 Error Rate, Latency]
            CD4[Full Rollout<br/>🚀 100% → v2.0.0]
            CD1 --> CD2 --> CD3 --> CD4
        end
        
        subgraph "A/B Testing"
            AB1[Control Group<br/>👥 50% → v1.1.0]
            AB2[Treatment Group<br/>🧪 50% → v2.0.0]
            AB3[Statistical Analysis<br/>📊 Accuracy Comparison]
            AB4[Champion Selection<br/>🏆 Better Performer]
            AB1 --> AB3
            AB2 --> AB3
            AB3 --> AB4
        end
    end

    subgraph "Environment Management"
        direction LR
        
        subgraph "Development"
            DEV1[Local Models<br/>💻 Fast Iteration]
            DEV2[Low Accuracy OK<br/>📉 Speed > Precision]
            DEV3[Frequent Updates<br/>🔄 Multiple Versions/Day]
        end
        
        subgraph "Staging"
            STG1[Production-like Models<br/>🎭 Realistic Testing]
            STG2[Approval Gates<br/>✅ QA Validation]
            STG3[Performance Validation<br/>📊 SLA Compliance]
        end
        
        subgraph "Production"
            PROD1[Stable Models<br/>🏛️ Proven Performance]
            PROD2[High Availability<br/>⚡ 99.9% Uptime]
            PROD3[Monitoring & Alerts<br/>🚨 Drift Detection]
        end
    end

    subgraph "MLOps Integration Patterns"
        direction TB
        
        subgraph "CI/CD Pipeline"
            CI1[Model Training<br/>🔄 Automated on Data Changes]
            CI2[Validation Tests<br/>✅ Accuracy Thresholds]
            CI3[Deployment Pipeline<br/>🚀 Multi-Environment]
            CI4[Rollback Automation<br/>⏪ On Failure Detection]
            CI1 --> CI2 --> CI3 --> CI4
        end
        
        subgraph "Monitoring & Observability"
            MON1[Model Performance<br/>📊 Real-time Metrics]
            MON2[Data Drift Detection<br/>📈 Input Distribution]
            MON3[Concept Drift Detection<br/>🎯 Accuracy Degradation]
            MON4[Alert System<br/>🚨 Slack/Email Notifications]
            MON1 --> MON2 --> MON3 --> MON4
        end
    end

    subgraph "Rollback Strategies"
        direction TB
        
        RS1[Immediate Rollback<br/>⚡ Critical Failures]
        RS2[Gradual Rollback<br/>📉 Reduce Traffic Gradually]
        RS3[Feature Flag Rollback<br/>🎛️ Toggle Model Versions]
        RS4[Data-driven Rollback<br/>📊 Metric-based Triggers]
        
        RS1 --> RS2 --> RS3 --> RS4
    end

    %% Lifecycle Flow Connections
    BC3 --> MS1
    MS4 --> BS1
    REG1 --> BG1
    REG2 --> CD1
    REG3 --> AB1

    %% Deployment Flow Connections
    BG4 --> STG1
    CD4 --> STG1
    AB4 --> STG1
    STG3 --> PROD1

    %% MLOps Integration
    CI4 --> MON1
    MON4 --> RS1
    PROD3 --> MON2

    %% Versioning Connections
    VE1 -.-> II3
    VE2 -.-> II3
    VE3 -.-> BC3

    %% Environment Connections
    DEV3 --> STG1
    STG2 --> PROD1

    %% Styling
    classDef lifecycle fill:#e8f5e8,stroke:#2e7d32,stroke-width:2px
    classDef versioning fill:#e3f2fd,stroke:#1565c0,stroke-width:2px
    classDef registry fill:#fff3e0,stroke:#ef6c00,stroke-width:2px
    classDef deployment fill:#f3e5f5,stroke:#7b1fa2,stroke-width:2px
    classDef environment fill:#fce4ec,stroke:#c2185b,stroke-width:2px
    classDef mlops fill:#fff8e1,stroke:#f57f17,stroke-width:2px
    classDef rollback fill:#ffebee,stroke:#d32f2f,stroke-width:2px
    classDef stage fill:#e0f2f1,stroke:#00695c,stroke-width:1px

    %% Apply styles
    class MC1,MC2,MC3,II1,II2,II3,II4,BC1,BC2,BC3 lifecycle
    class VF1,VF2,VF3,VF4,VE1,VE2,VE3 versioning
    class MS1,MS2,MS3,MS4,BS1,BS2,BS3,REG1,REG2,REG3 registry
    class BG1,BG2,BG3,BG4,CD1,CD2,CD3,CD4,AB1,AB2,AB3,AB4 deployment
    class DEV1,DEV2,DEV3,STG1,STG2,STG3,PROD1,PROD2,PROD3 environment
    class CI1,CI2,CI3,CI4,MON1,MON2,MON3,MON4 mlops
    class RS1,RS2,RS3,RS4 rollback

    %% Pattern Annotations
    note1[Repository Pattern:<br/>Model storage abstraction<br/>with versioning support]
    note2[Strategy Pattern:<br/>Multiple deployment<br/>strategies available]
    note3[Observer Pattern:<br/>Monitoring triggers<br/>rollback automation]
    note4[Command Pattern:<br/>Deployment operations<br/>are reversible]

    %% Position annotations
    note1 -.-> MS1
    note2 -.-> BG1
    note3 -.-> MON1
    note4 -.-> CI1
```

```markdown
Key Lifecycle Components:
🟢 Development Lifecycle (Repository Pattern):

Model Creation: Initial training with performance metrics
Iterative Improvement: Minor version updates with incremental gains
Breaking Changes: Major version bumps for architectural changes

🔵 Semantic Versioning Strategy:

MAJOR.MINOR.PATCH format following software engineering best practices
Clear rules for when to increment each version component
Concrete examples showing version progression

🟡 Model Registry (Repository Pattern):

Metadata Storage: Complete model information and performance metrics
Binary Storage: Model weights and inference configurations
Registry Examples: Real model families with version histories

Deployment Strategies:
🟣 Three Primary Deployment Patterns:

Blue-Green Deployment: Zero-downtime with instant rollback capability
Canary Deployment: Gradual rollout with traffic splitting
A/B Testing: Statistical comparison between model versions

🌸 Environment Management:

Development: Fast iteration with relaxed quality gates
Staging: Production-like validation with approval processes
Production: High availability with comprehensive monitoring

MLOps Integration:
🟨 CI/CD Pipeline: Automated model training, validation, and deployment
🔴 Rollback Strategies: Multiple rollback patterns for different failure scenarios
📊 Monitoring & Observability: Real-time performance tracking with drift detection
Design Patterns Highlighted:

Repository Pattern: Model storage abstraction supporting multiple backends
Strategy Pattern: Pluggable deployment strategies based on requirements
Observer Pattern: Monitoring systems trigger automated responses
Command Pattern: Deployment operations are encapsulated and reversible

Technical Implementation Details:

Version Examples: Shows actual progression from v1.0.0 → v2.0.0
Performance Tracking: Accuracy improvements from 0.89 to 0.94
Deployment Metrics: Traffic splitting percentages and success criteria
Rollback Triggers: Data-driven and threshold-based rollback automation

This visual perfectly supports your talking points about:

Applying software engineering practices to ML models
Semantic versioning for models with clear upgrade paths
Production deployment strategies borrowed from web services
MLOps patterns integrated directly into the testing framework
How model management becomes a first-class concern in the architecture
```

---

# Slide 7: Advanced Detection Algorithms
**Title:** "Beyond Pixel Comparison"

## Script:
"Let's dive into the ML algorithms. We use three main approaches, each optimized for different types of visual validation.

*click through algorithms*

**Anomaly Detection**: Uses autoencoders to learn normal patterns. We train on known-good screenshots, then detect deviations in the reconstruction error. This catches subtle UI regressions that pixel comparison misses.

```typescript
class AnomalyDetector extends BaseDetector {
  async detect(imageData: Buffer, modelLabel: string): Promise<ValidationResult> {
    const features = await this.extractFeatures(imageData);
    const reconstruction = await this.model.reconstruct(features);
    const anomalyScore = this.calculateReconstructionError(features, reconstruction);
    
    return this.createValidationResult(anomalyScore, threshold);
  }
}
```

**Regression Detection**: Siamese networks that learn similarity metrics. Instead of exact matching, they understand semantic similarity - a button that's 2px to the right is still the same button.

**Layout Detection**: Computer vision techniques for structural analysis. We detect elements, analyze spatial relationships, and validate responsive behavior across viewports.

The beauty is the pluggable architecture - you can combine detectors or swap algorithms without changing your tests."

## Key Technical Points:

### Algorithm Comparison:
- **Anomaly Detection (Autoencoder)**:
    - Accuracy: 92%
    - Speed: 150ms
    - Best for: Unknown UI changes, security issues, third-party widgets
    - Threshold: 0.15 (configurable)

- **Regression Detection (Siamese Network)**:
    - Accuracy: 96%
    - Speed: 80ms
    - Best for: A/B testing, cross-browser validation, release testing
    - Threshold: 0.85 (high precision)

- **Layout Detection (Computer Vision)**:
    - Accuracy: 89%
    - Speed: 200ms
    - Best for: Responsive design, accessibility, form validation
    - Elements: 15+ types (buttons, forms, text, etc.)

### Strategy Pattern Implementation:
```typescript
interface DetectionStrategy {
  detect(imageData: Buffer, config: any): Promise<ValidationResult>;
  supports(type: string): boolean;
}

class DetectionContext {
  private strategy: DetectionStrategy;
  
  setStrategy(strategy: DetectionStrategy): void {
    this.strategy = strategy;
  }
  
  async executeDetection(imageData: Buffer, config: any): Promise<ValidationResult> {
    return await this.strategy.detect(imageData, config);
  }
}
```

### Hybrid Detection Approach:
- **Multi-Algorithm Pipeline**: Combines all three algorithms
- **Weighted Scoring**: Each algorithm contributes based on confidence
- **Consensus Decision**: Majority vote determines final result
- **Detailed Reporting**: Per-algorithm breakdown for debugging

### Performance Characteristics:
- **Model Size**: 10-50MB per algorithm
- **Inference RAM**: 200-500MB peak usage
- **Batch Processing**: Optimizes throughput for multiple images
- **GPU Acceleration**: Parallel inference for scaling
- **Model Quantization**: Reduces size and improves speed
- **Edge Deployment**: Local processing capabilities

### Use Case Matrix:

**✅ Anomaly Detection Good For:**
- New UI components (unknown elements)
- CSS injection attacks (security issues)
- Third-party widget changes (external dependencies)

**❌ Anomaly Detection Bad For:**
- Known baseline testing (use regression instead)

**✅ Regression Detection Good For:**
- A/B test validation (version comparison)
- Cross-browser testing (consistent appearance)
- Release validation (no visual breaks)

**❌ Regression Detection Bad For:**
- Dynamic content (use anomaly instead)

**✅ Layout Detection Good For:**
- Responsive design (mobile/desktop layout)
- Accessibility testing (element positioning)
- Form validation (field alignment)

**❌ Layout Detection Bad For:**
- Pixel-perfect testing (use regression instead)

## Demo Opportunities:
1. Show all three algorithms running on the same image
2. Demonstrate hybrid detection with consensus voting
3. Compare performance metrics across algorithms
4. Show algorithm selection based on use case

## Q&A Preparation:
- **Algorithm Selection**: How to choose the right algorithm for specific scenarios
- **Training Data**: How much data is needed for each algorithm type
- **Performance Tuning**: Balancing accuracy vs. speed
- **Custom Algorithms**: How to implement domain-specific detection logic
- **Model Updates**: Strategies for retraining and model evolution


---

# Slide 8: Parallel Execution & Resource Management
**Title:** "Scaling Testing Infrastructure"

## Script:
"Scaling this framework requires careful resource management. We implement several patterns to handle parallel execution efficiently.

*show scaling architecture*

**Worker Pool Pattern**: Each test worker gets its own browser instance, model cache, and database connections. Workers are isolated but share read-only resources like trained models.

```typescript
class TestWorker {
  private modelCache: Map<string, LoadedModel> = new Map();
  private connectionPool: ConnectionPool;
  
  async initialize(): Promise<void> {
    // Warm up models for this worker
    await this.preloadFrequentModels();
    // Initialize connection pool with worker-specific config
    this.connectionPool = new ConnectionPool(this.workerId);
  }
}
```

**Resource Sharing**: Models are loaded once and shared via memory mapping. Training data is cached with LRU eviction. Database connections use pooling with connection affinity.

**Back-pressure Handling**: When ML inference is slow, we queue requests and apply back-pressure to prevent memory exhaustion. The Observer pattern notifies tests when resources are available.

The framework can scale from single-threaded development to distributed execution across multiple machines while maintaining deterministic behavior."

## Key Technical Points:

### Worker Isolation Architecture:
```typescript
interface WorkerConfig {
  workerId: string;
  browserType: 'chromium' | 'firefox' | 'safari';
  maxConcurrentTests: number;
  modelCacheSize: number;
  memoryLimit: string;
}

class WorkerManager {
  private workers: Map<string, TestWorker> = new Map();
  
  async createWorker(config: WorkerConfig): Promise<TestWorker> {
    const worker = new TestWorker(config);
    await worker.initialize();
    this.workers.set(config.workerId, worker);
    return worker;
  }
  
  async distributeTest(test: TestCase): Promise<TestResult> {
    const availableWorker = await this.findAvailableWorker();
    return await availableWorker.executeTest(test);
  }
}
```

### Shared Resource Management:

**Model Storage Strategy:**
- **Memory Mapping**: Shared model data across workers
- **LRU Cache**: Automatic eviction of unused models
- **Warm-up Strategy**: Preload frequently used models
- **Version Management**: Handle model updates without downtime

**Database Connection Pooling:**
- **Worker Affinity**: Sticky connections per worker
- **Health Monitoring**: Detect and replace failed connections
- **Failover Strategy**: Backup connection handling
- **Connection Limits**: Prevent resource exhaustion

**Configuration Management:**
- **Environment Config**: Shared base settings
- **Worker-Specific Config**: Process-level overrides
- **Runtime Updates**: Hot reloading capabilities
- **Config Validation**: Schema checking and validation

### Back-pressure & Flow Control:

```typescript
class BackPressureManager {
  private requestQueue: Queue<TestRequest> = new Queue();
  private maxConcurrentRequests: number = 10;
  private currentRequests: number = 0;
  
  async enqueueRequest(request: TestRequest): Promise<TestResult> {
    if (this.currentRequests >= this.maxConcurrentRequests) {
      await this.requestQueue.enqueue(request);
      return await this.waitForCapacity();
    }
    
    return await this.executeRequest(request);
  }
  
  private async executeRequest(request: TestRequest): Promise<TestResult> {
    this.currentRequests++;
    try {
      const result = await this.processRequest(request);
      return result;
    } finally {
      this.currentRequests--;
      this.processQueue();
    }
  }
}
```

### ML Inference Throttling:
- **Inference Queue**: Buffer ML requests to prevent overload
- **Batch Processing**: Group similar requests for efficiency
- **Circuit Breaker**: Protect against ML service overload
- **Fallback Strategy**: Simple validation when ML is unavailable

### Resource Monitoring:
- **CPU Usage**: Per-worker tracking and alerts
- **Memory Usage**: Heap monitoring with GC pressure detection
- **I/O Metrics**: Disk and network load monitoring
- **Custom Metrics**: Framework-specific performance indicators

### Scaling Strategies:

**Horizontal Scaling:**
```typescript
interface ScalingConfig {
  minWorkers: number;
  maxWorkers: number;
  scaleUpThreshold: number;
  scaleDownThreshold: number;
  cooldownPeriod: number;
}

class AutoScaler {
  async scaleBasedOnLoad(currentLoad: number, config: ScalingConfig): Promise<void> {
    if (currentLoad > config.scaleUpThreshold) {
      await this.addWorkers(this.calculateWorkersNeeded(currentLoad));
    } else if (currentLoad < config.scaleDownThreshold) {
      await this.removeWorkers(this.calculateExcessWorkers(currentLoad));
    }
  }
}
```

**Vertical Scaling:**
- **CPU Optimization**: Multi-core usage patterns
- **Memory Tuning**: Heap size adjustment strategies
- **I/O Optimization**: Async operation patterns
- **Model Quantization**: Reduced memory footprint

**Hybrid Scaling:**
- **Edge Computing**: Local processing capabilities
- **Cloud Bursting**: Peak load handling in cloud
- **GPU Acceleration**: ML inference speed improvements
- **CDN Integration**: Model distribution optimization

### Performance Optimization Patterns:

**Model Loading Optimization:**
- **Lazy Loading**: Load models on demand
- **Predictive Loading**: Anticipate model usage patterns
- **Model Sharing**: Cross-worker cache utilization
- **Compression**: Reduced model transfer time

**Test Execution Optimization:**
- **Test Parallelization**: Independent test execution
- **Dependency Management**: Optimal test ordering
- **Resource Cleanup**: Prevent memory leaks
- **Result Streaming**: Real-time result updates

**Browser Optimization:**
- **Page Pool Reuse**: Reuse browser tabs efficiently
- **Headless Mode**: Eliminate GUI overhead
- **Resource Blocking**: Skip unnecessary resource loads
- **Parallel Navigation**: Concurrent page loading

### Monitoring & Observability:

```typescript
interface PerformanceMetrics {
  workerUtilization: number;
  averageTestDuration: number;
  queueDepth: number;
  memoryUsage: number;
  cpuUsage: number;
  errorRate: number;
}

class PerformanceMonitor {
  private metrics: PerformanceMetrics;
  
  async collectMetrics(): Promise<PerformanceMetrics> {
    return {
      workerUtilization: await this.calculateWorkerUtilization(),
      averageTestDuration: await this.getAverageTestDuration(),
      queueDepth: this.requestQueue.length,
      memoryUsage: process.memoryUsage().heapUsed,
      cpuUsage: await this.getCpuUsage(),
      errorRate: await this.calculateErrorRate()
    };
  }
}
```

## Demo Opportunities:
1. Live monitoring dashboard showing worker utilization
2. Demonstrate auto-scaling based on load
3. Show resource sharing efficiency metrics
4. Walk through back-pressure handling under load

## Q&A Preparation:
- **Scaling Limits**: Maximum number of workers and associated costs
- **Resource Optimization**: Memory usage patterns and optimization strategies
- **Failure Handling**: What happens when workers crash or become unresponsive
- **Cross-Machine Distribution**: Strategies for distributed execution
- **Performance Tuning**: Balancing throughput vs. resource consumption

```mermaid
graph TB
    subgraph "Test Orchestration Layer"
        direction TB
        TO1[Test Runner<br/>🎭 Cucumber Main Process]
        TO2[Worker Pool Manager<br/>⚙️ Resource Allocation]
        TO3[Load Balancer<br/>⚖️ Test Distribution]
        TO4[Result Aggregator<br/>📊 Collect Results]
        
        TO1 --> TO2 --> TO3 --> TO4
    end

    subgraph "Worker Isolation Pattern"
        direction LR
        
        subgraph "Worker 1 (Node.js Process)"
            W1_1[Browser Instance<br/>🌐 Chromium Process]
            W1_2[Site Facade<br/>🏛️ FooSite Instance]
            W1_3[Model Cache<br/>🧠 Loaded ML Models]
            W1_4[Connection Pool<br/>🔗 DB Connections]
            W1_5[Memory Space<br/>💾 Isolated Heap]
            
            W1_1 --> W1_2 --> W1_3 --> W1_4 --> W1_5
        end
        
        subgraph "Worker 2 (Node.js Process)"
            W2_1[Browser Instance<br/>🌐 Firefox Process]
            W2_2[Site Facade<br/>🏛️ BarSite Instance]
            W2_3[Model Cache<br/>🧠 Loaded ML Models]
            W2_4[Connection Pool<br/>🔗 DB Connections]
            W2_5[Memory Space<br/>💾 Isolated Heap]
            
            W2_1 --> W2_2 --> W2_3 --> W2_4 --> W2_5
        end
        
        subgraph "Worker N (Node.js Process)"
            WN_1[Browser Instance<br/>🌐 Safari Process]
            WN_2[Site Facade<br/>🏛️ BazSite Instance]
            WN_3[Model Cache<br/>🧠 Loaded ML Models]
            WN_4[Connection Pool<br/>🔗 DB Connections]
            WN_5[Memory Space<br/>💾 Isolated Heap]
            
            WN_1 --> WN_2 --> WN_3 --> WN_4 --> WN_5
        end
    end

    subgraph "Shared Resource Management"
        direction TB
        
        subgraph "Model Storage (Read-Only Sharing)"
            MS1[Model Registry<br/>📚 Centralized Storage]
            MS2[Memory Mapping<br/>🗺️ Shared Model Data]
            MS3[LRU Cache<br/>🔄 Eviction Policy]
            MS4[Warm-up Strategy<br/>🚀 Preload Frequent Models]
            
            MS1 --> MS2 --> MS3 --> MS4
        end
        
        subgraph "Database Connection Pooling"
            DB1[Connection Manager<br/>🏊 Pool Coordinator]
            DB2[Worker Affinity<br/>🔗 Sticky Connections]
            DB3[Health Monitoring<br/>💗 Connection Status]
            DB4[Failover Strategy<br/>🔄 Backup Connections]
            
            DB1 --> DB2 --> DB3 --> DB4
        end
        
        subgraph "Configuration Management"
            CM1[Environment Config<br/>⚙️ Shared Settings]
            CM2[Worker-Specific Config<br/>👤 Process Overrides]
            CM3[Runtime Updates<br/>🔄 Hot Reloading]
            CM4[Config Validation<br/>✅ Schema Checking]
            
            CM1 --> CM2 --> CM3 --> CM4
        end
    end

    subgraph "Back-pressure & Flow Control"
        direction TB
        
        subgraph "Request Queue Management"
            RQ1[Test Queue<br/>📋 Pending Tests]
            RQ2[Priority Scheduling<br/>⭐ High/Low Priority]
            RQ3[Rate Limiting<br/>🚦 Max Concurrent Tests]
            RQ4[Queue Metrics<br/>📊 Wait Time, Length]
            
            RQ1 --> RQ2 --> RQ3 --> RQ4
        end
        
        subgraph "ML Inference Throttling"
            MIT1[Inference Queue<br/>🧠 ML Request Buffer]
            MIT2[Batch Processing<br/>📦 Group Similar Requests]
            MIT3[Circuit Breaker<br/>⚡ Overload Protection]
            MIT4[Fallback Strategy<br/>🔄 Simple Validation]
            
            MIT1 --> MIT2 --> MIT3 --> MIT4
        end
        
        subgraph "Resource Monitoring"
            RM1[CPU Usage<br/>💻 Per-Worker Tracking]
            RM2[Memory Usage<br/>🧠 Heap Monitoring]
            RM3[I/O Metrics<br/>💾 Disk/Network Load]
            RM4[GC Pressure<br/>🗑️ Garbage Collection]
            
            RM1 --> RM2 --> RM3 --> RM4
        end
    end

    subgraph "Scaling Strategies"
        direction LR
        
        subgraph "Horizontal Scaling"
            HS1[Multi-Machine Setup<br/>🖥️ Distributed Workers]
            HS2[Container Orchestration<br/>🐳 Docker/Kubernetes]
            HS3[Auto-scaling Rules<br/>📈 Load-based Scaling]
            HS4[Service Discovery<br/>🔍 Worker Registration]
        end
        
        subgraph "Vertical Scaling"
            VS1[CPU Optimization<br/>⚡ Multi-core Usage]
            VS2[Memory Tuning<br/>🧠 Heap Size Adjustment]
            VS3[I/O Optimization<br/>💾 Async Operations]
            VS4[Model Quantization<br/>📉 Reduced Memory]
        end
        
        subgraph "Hybrid Scaling"
            HYS1[Edge Computing<br/>🌐 Local Processing]
            HYS2[Cloud Bursting<br/>☁️ Peak Load Handling]
            HYS3[GPU Acceleration<br/>🎮 ML Inference Speed]
            HYS4[CDN Integration<br/>🚀 Model Distribution]
        end
    end

    subgraph "Performance Optimization Patterns"
        direction TB
        
        subgraph "Model Loading Optimization"
            MLO1[Lazy Loading<br/>⏳ Load on Demand]
            MLO2[Predictive Loading<br/>🔮 Anticipate Usage]
            MLO3[Model Sharing<br/>🤝 Cross-Worker Cache]
            MLO4[Compression<br/>📦 Reduced Transfer Time]
        end
        
        subgraph "Test Execution Optimization"
            TEO1[Test Parallelization<br/>⚡ Independent Tests]
            TEO2[Dependency Management<br/>🔗 Test Ordering]
            TEO3[Resource Cleanup<br/>🧹 Prevent Leaks]
            TEO4[Result Streaming<br/>📡 Real-time Updates]
        end
        
        subgraph "Browser Optimization"
            BO1[Page Pool Reuse<br/>🔄 Reuse Browser Tabs]
            BO2[Headless Mode<br/>👻 No GUI Overhead]
            BO3[Resource Blocking<br/>🚫 Skip Unnecessary Loads]
            BO4[Parallel Navigation<br/>⚡ Concurrent Page Loads]
        end
    end

    subgraph "Monitoring & Observability"
        direction TB
        
        MO1[Real-time Metrics<br/>📊 Live Dashboard]
        MO2[Worker Health Status<br/>💗 Process Monitoring]
        MO3[Performance Alerts<br/>🚨 Threshold Violations]
        MO4[Resource Usage Trends<br/>📈 Historical Analysis]
        MO5[Bottleneck Detection<br/>🔍 Performance Hotspots]
        
        MO1 --> MO2 --> MO3 --> MO4 --> MO5
    end

    %% Orchestration to Workers
    TO3 --> W1_1
    TO3 --> W2_1
    TO3 --> WN_1

    %% Workers to Shared Resources
    W1_3 --> MS2
    W2_3 --> MS2
    WN_3 --> MS2

    W1_4 --> DB2
    W2_4 --> DB2
    WN_4 --> DB2

    %% Back-pressure connections
    RQ3 --> MIT1
    MIT3 --> RM1
    RM4 --> MO1

    %% Scaling connections
    HS3 --> MO5
    VS2 --> RM2
    HYS2 --> HS1

    %% Optimization connections
    MLO2 --> MS4
    TEO1 --> RQ2
    BO2 --> W1_1

    %% Results flow back
    W1_2 --> TO4
    W2_2 --> TO4
    WN_2 --> TO4

    %% Styling
    classDef orchestration fill:#e3f2fd,stroke:#1565c0,stroke-width:2px
    classDef worker fill:#f3e5f5,stroke:#7b1fa2,stroke-width:2px
    classDef shared fill:#e8f5e8,stroke:#2e7d32,stroke-width:2px
    classDef backpressure fill:#fff3e0,stroke:#ef6c00,stroke-width:2px
    classDef scaling fill:#fce4ec,stroke:#c2185b,stroke-width:2px
    classDef optimization fill:#fff8e1,stroke:#f57f17,stroke-width:2px
    classDef monitoring fill:#ffebee,stroke:#d32f2f,stroke-width:2px

    %% Apply styles
    class TO1,TO2,TO3,TO4 orchestration
    class W1_1,W1_2,W1_3,W1_4,W1_5,W2_1,W2_2,W2_3,W2_4,W2_5,WN_1,WN_2,WN_3,WN_4,WN_5 worker
    class MS1,MS2,MS3,MS4,DB1,DB2,DB3,DB4,CM1,CM2,CM3,CM4 shared
    class RQ1,RQ2,RQ3,RQ4,MIT1,MIT2,MIT3,MIT4,RM1,RM2,RM3,RM4 backpressure
    class HS1,HS2,HS3,HS4,VS1,VS2,VS3,VS4,HYS1,HYS2,HYS3,HYS4 scaling
    class MLO1,MLO2,MLO3,MLO4,TEO1,TEO2,TEO3,TEO4,BO1,BO2,BO3,BO4 optimization
    class MO1,MO2,MO3,MO4,MO5 monitoring
```
---
# Slide 9: Error Handling & Observability
**Title:** "Production-Ready Reliability Patterns"

## Script:
"In production, things fail. Let's look at how we handle it systematically.

*walk through error handling layers*

**Circuit Breaker Pattern**: ML inference can be slow or fail. We implement circuit breakers that fall back to simpler validation when models are unavailable.

```typescript
class MLCircuitBreaker {
  async executeWithFallback<T>(
    operation: () => Promise<T>,
    fallback: () => Promise<T>
  ): Promise<T> {
    if (this.state === CircuitState.OPEN) {
      return await fallback();
    }
    
    try {
      const result = await operation();
      this.recordSuccess();
      return result;
    } catch (error) {
      this.recordFailure();
      if (this.shouldTripCircuit()) {
        this.state = CircuitState.OPEN;
      }
      return await fallback();
    }
  }
}
```

**Retry with Backoff**: Network calls, database operations, and browser actions all use exponential backoff with jitter. We distinguish between retryable and non-retryable errors.

**Rich Diagnostics**: When tests fail, we collect comprehensive context - screenshots, DOM snapshots, network logs, model inference details, and system metrics. The Composite pattern lets us build complex diagnostic reports.

**Observability**: We instrument everything - test execution times, model inference latency, resource utilization, and failure patterns. This data feeds back into framework improvements."

## Key Technical Points:

### Error Classification System:

```typescript
enum ErrorType {
  TRANSIENT = 'transient',      // Network, timeout, rate limit
  SYSTEM = 'system',            // Out of memory, disk full
  APPLICATION = 'application',   // Logic bugs, invalid state
  EXTERNAL = 'external',        // API down, database unavailable
  ML_MODEL = 'ml_model'         // Inference failure, model corrupt
}

interface ErrorClassifier {
  classify(error: Error): {
    type: ErrorType;
    retryable: boolean;
    severity: 'low' | 'medium' | 'high' | 'critical';
    strategy: ErrorHandlingStrategy;
  };
}
```

### Circuit Breaker Implementation:

```typescript
enum CircuitState {
  CLOSED = 'closed',
  OPEN = 'open',
  HALF_OPEN = 'half_open'
}

class CircuitBreaker {
  private state: CircuitState = CircuitState.CLOSED;
  private failureCount: number = 0;
  private lastFailureTime: number = 0;
  private successCount: number = 0;
  
  constructor(
    private failureThreshold: number = 5,
    private recoveryTimeout: number = 60000,
    private successThreshold: number = 3
  ) {}
  
  async execute<T>(operation: () => Promise<T>): Promise<T> {
    if (this.state === CircuitState.OPEN) {
      if (this.shouldAttemptReset()) {
        this.state = CircuitState.HALF_OPEN;
      } else {
        throw new Error('Circuit breaker is OPEN');
      }
    }
    
    try {
      const result = await operation();
      this.onSuccess();
      return result;
    } catch (error) {
      this.onFailure();
      throw error;
    }
  }
  
  private onSuccess(): void {
    this.failureCount = 0;
    if (this.state === CircuitState.HALF_OPEN) {
      this.successCount++;
      if (this.successCount >= this.successThreshold) {
        this.state = CircuitState.CLOSED;
        this.successCount = 0;
      }
    }
  }
  
  private onFailure(): void {
    this.failureCount++;
    this.lastFailureTime = Date.now();
    if (this.failureCount >= this.failureThreshold) {
      this.state = CircuitState.OPEN;
    }
  }
}
```

### Retry Strategy with Exponential Backoff:

```typescript
interface RetryConfig {
  maxAttempts: number;
  baseDelay: number;
  maxDelay: number;
  backoffMultiplier: number;
  jitterMax: number;
  retryableErrors: ErrorType[];
}

class ExponentialBackoffRetry {
  constructor(private config: RetryConfig) {}
  
  async execute<T>(operation: () => Promise<T>): Promise<T> {
    let attempt = 0;
    let lastError: Error;
    
    while (attempt < this.config.maxAttempts) {
      try {
        return await operation();
      } catch (error) {
        lastError = error;
        attempt++;
        
        if (!this.isRetryable(error) || attempt >= this.config.maxAttempts) {
          throw error;
        }
        
        const delay = this.calculateDelay(attempt);
        await this.sleep(delay);
      }
    }
    
    throw lastError!;
  }
  
  private calculateDelay(attempt: number): number {
    const exponentialDelay = this.config.baseDelay * 
      Math.pow(this.config.backoffMultiplier, attempt - 1);
    const cappedDelay = Math.min(exponentialDelay, this.config.maxDelay);
    const jitter = Math.random() * this.config.jitterMax;
    return cappedDelay + jitter;
  }
}
```

### Comprehensive Diagnostic Collection:

```typescript
interface DiagnosticData {
  testContext: TestContextData;
  visualEvidence: VisualEvidenceData;
  systemState: SystemStateData;
  errorAnalysis: ErrorAnalysisData;
}

class DiagnosticCollector {
  async collectDiagnostics(error: Error, context: TestContext): Promise<DiagnosticData> {
    const [testContext, visualEvidence, systemState, errorAnalysis] = await Promise.all([
      this.captureTestContext(context),
      this.captureVisualEvidence(context),
      this.captureSystemState(),
      this.analyzeError(error, context)
    ]);
    
    return {
      testContext,
      visualEvidence,
      systemState,
      errorAnalysis
    };
  }
  
  private async captureTestContext(context: TestContext): Promise<TestContextData> {
    return {
      testName: context.testName,
      tags: context.tags,
      environment: context.environment,
      browserState: await this.captureBrowserState(context.page),
      domSnapshot: await context.page.content(),
      networkActivity: await this.captureNetworkActivity(context.page),
      consoleLogs: await this.captureConsoleLogs(context.page)
    };
  }
  
  private async captureVisualEvidence(context: TestContext): Promise<VisualEvidenceData> {
    return {
      fullPageScreenshot: await context.page.screenshot({ fullPage: true }),
      elementScreenshots: await this.captureElementScreenshots(context),
      videoRecording: await this.getVideoRecording(context),
      beforeAfterComparison: await this.generateBeforeAfterComparison(context),
      annotatedScreenshots: await this.generateAnnotatedScreenshots(context)
    };
  }
}
```

### Observability & Monitoring Pipeline:

```typescript
interface MonitoringMetrics {
  testExecution: TestExecutionMetrics;
  browserPerformance: BrowserPerformanceMetrics;
  mlInference: MLInferenceMetrics;
  infrastructure: InfrastructureMetrics;
  business: BusinessMetrics;
}

class ObservabilityPipeline {
  private metricsCollectors: Map<string, MetricsCollector> = new Map();
  private alertManager: AlertManager;
  
  async collectMetrics(): Promise<MonitoringMetrics> {
    const collectors = Array.from(this.metricsCollectors.values());
    const metrics = await Promise.all(
      collectors.map(collector => collector.collect())
    );
    
    return this.aggregateMetrics(metrics);
  }
  
  async processMetrics(metrics: MonitoringMetrics): Promise<void> {
    // Real-time monitoring
    await this.updateLiveDashboard(metrics);
    
    // Anomaly detection
    const anomalies = await this.detectAnomalies(metrics);
    if (anomalies.length > 0) {
      await this.alertManager.triggerAlerts(anomalies);
    }
    
    // Performance tracking
    await this.updatePerformanceTrends(metrics);
    
    // Health checks
    await this.performHealthChecks(metrics);
  }
}
```

### Fallback Strategies by Component:

**ML Model Fallbacks:**
```typescript
class MLModelFallbackChain {
  private fallbackStrategies: FallbackStrategy[] = [
    new PrimaryModelStrategy(),
    new SimplerModelStrategy(),
    new PixelComparisonStrategy(),
    new SkipValidationStrategy()
  ];
  
  async executeValidation(imageData: Buffer, config: ValidationConfig): Promise<ValidationResult> {
    for (const strategy of this.fallbackStrategies) {
      try {
        if (await strategy.canExecute(config)) {
          return await strategy.execute(imageData, config);
        }
      } catch (error) {
        console.warn(`Fallback strategy ${strategy.name} failed:`, error);
        continue;
      }
    }
    
    throw new Error('All fallback strategies exhausted');
  }
}
```

**Database Fallbacks:**
- Primary database → Read replica → Cached data → Mock data

**Browser Fallbacks:**
- Browser crash → Restart browser → Different browser → Headless mode

### Error Recovery Patterns:

```typescript
class ErrorRecoveryManager {
  async handleError(error: Error, context: TestContext): Promise<RecoveryResult> {
    // 1. Preserve context
    const preservedState = await this.preserveContext(context);
    
    // 2. Select recovery strategy
    const strategy = await this.selectRecoveryStrategy(error, context);
    
    // 3. Execute recovery
    const recoveryResult = await strategy.execute(preservedState);
    
    // 4. Validate recovery
    const isRecovered = await this.validateRecovery(recoveryResult, context);
    
    // 5. Resume or fail
    if (isRecovered) {
      return { success: true, resumePoint: recoveryResult.resumePoint };
    } else {
      return { success: false, error: recoveryResult.error };
    }
  }
}
```

### Alerting Strategy:

```typescript
interface AlertRule {
  name: string;
  condition: (metrics: MonitoringMetrics) => boolean;
  severity: 'critical' | 'warning' | 'info';
  channels: NotificationChannel[];
  cooldownPeriod: number;
  escalationPolicy: EscalationPolicy;
}

class AlertManager {
  async evaluateAlerts(metrics: MonitoringMetrics): Promise<void> {
    for (const rule of this.alertRules) {
      if (rule.condition(metrics) && !this.isInCooldown(rule)) {
        await this.triggerAlert(rule, metrics);
        this.updateCooldown(rule);
      }
    }
  }
  
  private async triggerAlert(rule: AlertRule, metrics: MonitoringMetrics): Promise<void> {
    const alert: Alert = {
      ruleName: rule.name,
      severity: rule.severity,
      timestamp: new Date(),
      metrics: metrics,
      context: await this.gatherAlertContext(rule, metrics)
    };
    
    for (const channel of rule.channels) {
      await channel.send(alert);
    }
    
    // Start escalation timer if needed
    if (rule.escalationPolicy.enabled) {
      this.scheduleEscalation(alert, rule.escalationPolicy);
    }
  }
}
```

## Demo Opportunities:
1. Trigger circuit breaker and show fallback behavior
2. Demonstrate retry logic with simulated failures
3. Show comprehensive diagnostic collection on test failure
4. Walk through real-time monitoring dashboard
5. Simulate alert triggering and escalation

## Q&A Preparation:
- **Circuit Breaker Tuning**: How to set thresholds for different types of operations
- **Retry Strategy**: When to retry vs. when to fail fast
- **Diagnostic Overhead**: Performance impact of comprehensive diagnostic collection
- **Alert Fatigue**: Strategies for reducing noise in alerting systems
- **Recovery Strategies**: How to implement custom recovery logic for specific scenarios

```mermaid
flowchart TD
    subgraph "Error Classification & Handling Strategy"
        direction TB
        
        subgraph "Error Types"
            ET1[Transient Errors<br/>🔄 Network, Timeout, Rate Limit]
            ET2[System Errors<br/>💥 Out of Memory, Disk Full]
            ET3[Application Errors<br/>🐛 Logic Bugs, Invalid State]
            ET4[External Service Errors<br/>🌐 API Down, Database Unavailable]
            ET5[ML Model Errors<br/>🧠 Inference Failure, Model Corrupt]
        end
        
        subgraph "Handling Strategies"
            HS1[Retry with Backoff<br/>⏳ Exponential + Jitter]
            HS2[Circuit Breaker<br/>⚡ Fail Fast Pattern]
            HS3[Graceful Degradation<br/>📉 Reduced Functionality]
            HS4[Fallback Mechanisms<br/>🔄 Alternative Path]
            HS5[Fail Safe<br/>🛡️ Safe Default State]
        end
    end

    subgraph "Circuit Breaker Implementation"
        direction TB
        
        CB1[Request Incoming<br/>📥 Operation Call]
        CB2{Circuit State?<br/>🔍 Open/Closed/Half-Open}
        CB3[Execute Operation<br/>⚡ Normal Flow]
        CB4[Return Cached Result<br/>💾 Fallback Response]
        CB5[Record Success<br/>✅ Reset Failure Count]
        CB6[Record Failure<br/>❌ Increment Counter]
        CB7{Failure Threshold<br/>Reached?}
        CB8[Trip Circuit<br/>🚨 Set State = OPEN]
        CB9[Start Recovery Timer<br/>⏰ Half-Open Timeout]
        CB10[Test Single Request<br/>🧪 Probe Operation]
        CB11{Test Successful?<br/>✅ Recovery Check}
        CB12[Close Circuit<br/>🔓 Reset to Normal]
        CB13[Keep Open<br/>🔒 Extend Timer]
        
        CB1 --> CB2
        CB2 -->|CLOSED| CB3
        CB2 -->|OPEN| CB4
        CB2 -->|HALF-OPEN| CB10
        CB3 --> CB5
        CB3 --> CB6
        CB5 --> CB1
        CB6 --> CB7
        CB7 -->|YES| CB8
        CB7 -->|NO| CB1
        CB8 --> CB9
        CB9 --> CB10
        CB10 --> CB11
        CB11 -->|YES| CB12
        CB11 -->|NO| CB13
        CB12 --> CB1
        CB13 --> CB9
    end

    subgraph "Retry Strategy with Exponential Backoff"
        direction TB
        
        RS1[Initial Request<br/>📤 First Attempt]
        RS2{Request Failed?<br/>❌ Error Occurred}
        RS3[Check Retry Policy<br/>📋 Max Attempts, Error Type]
        RS4{Should Retry?<br/>🤔 Retryable Error}
        RS5[Calculate Backoff<br/>⏰ 2^attempt * base + jitter]
        RS6[Wait Period<br/>⏳ Exponential Delay]
        RS7[Increment Attempt<br/>🔢 Counter++]
        RS8[Retry Request<br/>🔄 Next Attempt]
        RS9[Return Success<br/>✅ Request Completed]
        RS10[Return Failure<br/>❌ Max Retries Exceeded]
        
        RS1 --> RS2
        RS2 -->|NO| RS9
        RS2 -->|YES| RS3
        RS3 --> RS4
        RS4 -->|NO| RS10
        RS4 -->|YES| RS5
        RS5 --> RS6
        RS6 --> RS7
        RS7 --> RS8
        RS8 --> RS2
    end

    subgraph "Comprehensive Diagnostic Collection"
        direction TB
        
        subgraph "Test Context Capture"
            TCC1[Test Metadata<br/>📋 Name, Tags, Environment]
            TCC2[Browser State<br/>🌐 URL, Cookies, LocalStorage]
            TCC3[Page DOM Snapshot<br/>🏗️ HTML Structure]
            TCC4[Network Activity<br/>🌐 HAR File, API Calls]
            TCC5[Console Logs<br/>📝 Browser Console Output]
        end
        
        subgraph "Visual Evidence"
            VE1[Full Page Screenshot<br/>📸 Complete View]
            VE2[Element Screenshots<br/>🎯 Focused Captures]
            VE3[Video Recording<br/>🎬 Test Execution]
            VE4[Before/After Comparison<br/>📊 Visual Diff]
            VE5[Annotated Screenshots<br/>✏️ Highlighted Issues]
        end
        
        subgraph "System State"
            SS1[Memory Usage<br/>🧠 Heap, RSS, External]
            SS2[CPU Metrics<br/>💻 Usage, Load Average]
            SS3[Database State<br/>🗃️ Connection Pool, Queries]
            SS4[External Service Status<br/>🌐 API Response Times]
            SS5[ML Model State<br/>🧠 Loaded Models, Inference Times]
        end
        
        subgraph "Error Analysis"
            EA1[Stack Traces<br/>📚 Full Call Stack]
            EA2[Error Classification<br/>🏷️ Type, Severity, Category]
            EA3[Root Cause Analysis<br/>🔍 Automated Suggestions]
            EA4[Similar Failures<br/>📈 Historical Patterns]
            EA5[Fix Recommendations<br/>💡 Suggested Actions]
        end
    end

    subgraph "Observability & Monitoring Pipeline"
        direction TB
        
        subgraph "Metrics Collection"
            MC1[Test Execution Metrics<br/>⏱️ Duration, Success Rate]
            MC2[Browser Performance<br/>🌐 Load Times, Memory]
            MC3[ML Inference Metrics<br/>🧠 Latency, Accuracy]
            MC4[Infrastructure Metrics<br/>🏗️ CPU, Memory, Disk]
            MC5[Business Metrics<br/>📊 Feature Coverage, Quality]
        end
        
        subgraph "Real-time Monitoring"
            RTM1[Live Dashboard<br/>📊 Current Test Status]
            RTM2[Alert System<br/>🚨 Threshold Violations]
            RTM3[Anomaly Detection<br/>🔍 Unusual Patterns]
            RTM4[Health Checks<br/>💗 System Vitals]
            RTM5[Performance Tracking<br/>📈 Trend Analysis]
        end
        
        subgraph "Alerting Strategy"
            AS1[Alert Rules<br/>📋 Conditions & Thresholds]
            AS2[Severity Levels<br/>⚠️ Critical, Warning, Info]
            AS3[Notification Channels<br/>📢 Slack, Email, PagerDuty]
            AS4[Alert Grouping<br/>📦 Reduce Noise]
            AS5[Escalation Policies<br/>⬆️ Team Hierarchy]
        end
    end

    subgraph "Fallback Strategies by Component"
        direction LR
        
        subgraph "ML Model Fallbacks"
            MLF1[Primary Model Failed<br/>❌ Inference Error]
            MLF2[Fallback to Simpler Model<br/>🔄 Lower Accuracy]
            MLF3[Pixel Comparison<br/>📊 Basic Visual Check]
            MLF4[Skip Visual Validation<br/>⏭️ Continue Test]
            
            MLF1 --> MLF2 --> MLF3 --> MLF4
        end
        
        subgraph "Database Fallbacks"
            DBF1[Primary DB Unavailable<br/>❌ Connection Failed]
            DBF2[Read Replica<br/>🔄 Secondary Database]
            DBF3[Cached Data<br/>💾 Last Known State]
            DBF4[Mock Data<br/>🎭 Test Fixtures]
            
            DBF1 --> DBF2 --> DBF3 --> DBF4
        end
        
        subgraph "Browser Fallbacks"
            BF1[Browser Crash<br/>💥 Process Died]
            BF2[Restart Browser<br/>🔄 New Instance]
            BF3[Different Browser<br/>🌐 Chrome → Firefox]
            BF4[Headless Mode<br/>👻 Reduce Resources]
            
            BF1 --> BF2 --> BF3 --> BF4
        end
    end

    subgraph "Error Recovery Patterns"
        direction TB
        
        ERP1[Error Detection<br/>🚨 Exception Caught]
        ERP2[Context Preservation<br/>💾 Save Current State]
        ERP3[Recovery Strategy Selection<br/>🎯 Choose Approach]
        ERP4[Recovery Execution<br/>⚡ Apply Strategy]
        ERP5[Validation<br/>✅ Verify Recovery]
        ERP6[Resume or Fail<br/>🚀 Continue Test]
        
        ERP1 --> ERP2 --> ERP3 --> ERP4 --> ERP5 --> ERP6
        
        subgraph "Recovery Strategies"
            REC1[Retry Operation<br/>🔄 Same Action]
            REC2[Alternative Path<br/>🛤️ Different Route]
            REC3[Degraded Mode<br/>📉 Reduced Functionality]
            REC4[Safe Shutdown<br/>🛡️ Clean Exit]
        end
        
        ERP3 --> REC1
        ERP3 --> REC2
        ERP3 --> REC3
        ERP3 --> REC4
    end

    %% Error Type to Strategy Mapping
    ET1 --> HS1
    ET2 --> HS3
    ET3 --> HS5
    ET4 --> HS2
    ET5 --> HS4

    %% Circuit Breaker to Retry
    CB4 --> RS1
    CB6 --> RS3

    %% Diagnostics triggered by errors
    RS10 --> TCC1
    CB8 --> VE1
    ERP1 --> SS1
    MLF1 --> EA1

    %% Monitoring feeds alerting
    MC1 --> RTM1
    RTM2 --> AS1
    AS2 --> AS3

    %% Fallbacks connect to recovery
    MLF4 --> ERP3
    DBF4 --> ERP3
    BF4 --> ERP3

    %% Styling
    classDef errorTypes fill:#ffebee,stroke:#d32f2f,stroke-width:2px
    classDef strategies fill:#e8f5e8,stroke:#2e7d32,stroke-width:2px
    classDef circuitBreaker fill:#fff3e0,stroke:#ef6c00,stroke-width:2px
    classDef retry fill:#e3f2fd,stroke:#1565c0,stroke-width:2px
    classDef diagnostics fill:#f3e5f5,stroke:#7b1fa2,stroke-width:2px
    classDef monitoring fill:#fce4ec,stroke:#c2185b,stroke-width:2px
    classDef fallbacks fill:#fff8e1,stroke:#f57f17,stroke-width:2px
    classDef recovery fill:#e0f2f1,stroke:#00695c,stroke-width:2px
    classDef decision fill:#fff59d,stroke:#f9a825,stroke-width:2px

    %% Apply styles
    class ET1,ET2,ET3,ET4,ET5 errorTypes
    class HS1,HS2,HS3,HS4,HS5 strategies
    class CB1,CB3,CB4,CB5,CB6,CB8,CB9,CB10,CB12,CB13 circuitBreaker
    class CB2,CB7,CB11 decision
    class RS1,RS2,RS3,RS4,RS5,RS6,RS7,RS8,RS9,RS10 retry
    class TCC1,TCC2,TCC3,TCC4,TCC5,VE1,VE2,VE3,VE4,VE5,SS1,SS2,SS3,SS4,SS5,EA1,EA2,EA3,EA4,EA5 diagnostics
    class MC1,MC2,MC3,MC4,MC5,RTM1,RTM2,RTM3,RTM4,RTM5,AS1,AS2,AS3,AS4,AS5 monitoring
    class MLF1,MLF2,MLF3,MLF4,DBF1,DBF2,DBF3,DBF4,BF1,BF2,BF3,BF4 fallbacks
    class ERP1,ERP2,ERP3,ERP4,ERP5,ERP6,REC1,REC2,REC3,REC4 recovery
```
---

# Slide 10: Extension Points & Plugin Architecture
**Title:** "Framework Extensibility Patterns"

## Script:
"The final technical aspect - extensibility. This framework uses several patterns to ensure you can customize without forking.

*show extension architecture*

**Plugin Pattern**: New detectors, trainers, or tools implement defined interfaces and register themselves with the framework.

```typescript
interface DetectorPlugin {
  name: string;
  version: string;
  detect(imageData: Buffer, config: any): Promise<ValidationResult>;
  supports(validationType: string): boolean;
}

class FrameworkRegistry {
  registerDetector(plugin: DetectorPlugin): void {
    this.detectors.set(plugin.name, plugin);
  }
  
  createDetector(name: string, config: any): DetectorPlugin {
    const DetectorClass = this.detectors.get(name);
    return new DetectorClass(config);
  }
}
```

**Hook System**: Lifecycle hooks let you inject custom behavior at framework decision points - before/after training, during validation, on test failure.

**Configuration Strategy**: Environment-specific configurations override base settings using the Strategy pattern. You can customize thresholds, algorithms, and behaviors per environment.

**Custom Elements**: The element registration system lets you create domain-specific elements. A `ShoppingCartElement` might know how to validate item counts and total prices.

This extensibility means the framework grows with your needs while maintaining backward compatibility and clean abstractions."

## Key Technical Points:

### Plugin Registry & Discovery System:

```typescript
interface PluginMetadata {
  name: string;
  version: string;
  description: string;
  author: string;
  dependencies: Record<string, string>;
  capabilities: string[];
}

class FrameworkRegistry {
  private plugins: Map<string, PluginInstance> = new Map();
  private pluginTypes: Map<string, PluginType> = new Map();
  
  async discoverPlugins(searchPaths: string[]): Promise<PluginMetadata[]> {
    const discovered: PluginMetadata[] = [];
    
    for (const path of searchPaths) {
      const pluginFiles = await this.scanDirectory(path, '**/*plugin.js');
      for (const file of pluginFiles) {
        const metadata = await this.loadPluginMetadata(file);
        if (await this.validatePlugin(metadata)) {
          discovered.push(metadata);
        }
      }
    }
    
    return this.resolveDependencies(discovered);
  }
  
  async loadPlugin(metadata: PluginMetadata): Promise<void> {
    const pluginModule = await import(metadata.entryPoint);
    const pluginInstance = new pluginModule.default(metadata);
    
    await this.validatePluginInterface(pluginInstance, metadata.type);
    await this.initializePlugin(pluginInstance);
    
    this.plugins.set(metadata.name, pluginInstance);
  }
}
```

### Plugin Interface Contracts:

**Detector Plugin Interface:**
```typescript
interface DetectorPlugin extends BasePlugin {
  readonly detectionTypes: string[];
  
  detect(imageData: Buffer, config: DetectionConfig): Promise<ValidationResult>;
  trainModel?(trainingData: TrainingData[], config: TrainingConfig): Promise<ModelInfo>;
  validateConfig(config: DetectionConfig): boolean;
  getDefaultConfig(): DetectionConfig;
}

class CustomOCRDetector implements DetectorPlugin {
  name = 'ocr-detector';
  version = '1.2.0';
  detectionTypes = ['text', 'ocr', 'accessibility'];
  
  async detect(imageData: Buffer, config: DetectionConfig): Promise<ValidationResult> {
    const extractedText = await this.performOCR(imageData, config.ocrEngine);
    const validationResults = await this.validateText(extractedText, config.expectedText);
    
    return {
      isValid: validationResults.isValid,
      confidence: validationResults.confidence,
      anomalies: validationResults.anomalies,
      metadata: {
        extractedText,
        detectionMethod: 'ocr',
        processingTime: validationResults.processingTime
      }
    };
  }
}
```

**Element Plugin Interface:**
```typescript
interface ElementPlugin extends BasePlugin {
  readonly elementType: string;
  readonly supportedActions: string[];
  
  createElement(page: Page, selector: string): BaseElement;
  validateElement(element: BaseElement): Promise<ValidationResult>;
  getElementCapabilities(): ElementCapability[];
}

class DataTableElement extends BaseElement implements ElementPlugin {
  elementType = 'data-table';
  supportedActions = ['sort', 'filter', 'paginate', 'search'];
  
  // Custom data table methods
  async sortByColumn(columnName: string, direction: 'asc' | 'desc'): Promise<void> {
    const header = this.locator.locator(`th:has-text("${columnName}")`);
    await header.click();
    
    if (direction === 'desc') {
      await header.click(); // Click again for descending
    }
  }
  
  async filterRows(criteria: Record<string, string>): Promise<void> {
    for (const [column, value] of Object.entries(criteria)) {
      const filterInput = this.locator.locator(`[data-filter-column="${column}"]`);
      await filterInput.fill(value);
    }
  }
  
  async getCellValue(row: number, column: string): Promise<string> {
    const cell = this.locator.locator(`tr:nth-child(${row + 1}) td[data-column="${column}"]`);
    return await cell.innerText();
  }
}
```

**Service Plugin Interface:**
```typescript
interface ServicePlugin extends BasePlugin {
  readonly serviceName: string;
  readonly baseUrl: string;
  readonly authType: AuthenticationType;
  
  createClient(config: ServiceConfig): ServiceClient;
  healthCheck(): Promise<HealthStatus>;
  getMockTemplates(): MockTemplate[];
  getOpenAPISchema(): OpenAPISchema;
}

class StripePaymentPlugin implements ServicePlugin {
  serviceName = 'stripe-payment';
  baseUrl = 'https://api.stripe.com/v1';
  authType = AuthenticationType.API_KEY;
  
  createClient(config: ServiceConfig): StripeClient {
    return new StripeClient({
      apiKey: config.apiKey,
      baseUrl: this.baseUrl,
      timeout: config.timeout || 30000
    });
  }
  
  getMockTemplates(): MockTemplate[] {
    return [
      {
        endpoint: '/charges',
        method: 'POST',
        response: { id: 'ch_test_123', status: 'succeeded', amount: 2000 }
      },
      {
        endpoint: '/charges',
        method: 'POST',
        error: { type: 'card_error', code: 'card_declined' }
      }
    ];
  }
}
```

### Hook System & Lifecycle Events:

```typescript
interface HookContext {
  testName: string;
  environment: string;
  timestamp: Date;
  metadata: Record<string, any>;
}

type HookHandler<T = any> = (context: HookContext, data?: T) => Promise<void> | void;

class HookManager {
  private hooks: Map<string, HookHandler[]> = new Map();
  
  registerHook(event: string, handler: HookHandler): void {
    const handlers = this.hooks.get(event) || [];
    handlers.push(handler);
    this.hooks.set(event, handlers);
  }
  
  async executeHooks(event: string, context: HookContext, data?: any): Promise<void> {
    const handlers = this.hooks.get(event) || [];
    
    for (const handler of handlers) {
      try {
        await handler(context, data);
      } catch (error) {
        console.error(`Hook handler failed for event ${event}:`, error);
        // Continue executing other hooks
      }
    }
  }
}

// Global Framework Hooks
enum FrameworkHooks {
  BEFORE_FRAMEWORK_INIT = 'beforeFrameworkInit',
  AFTER_FRAMEWORK_INIT = 'afterFrameworkInit',
  BEFORE_TEST_SUITE = 'beforeTestSuite',
  AFTER_TEST_SUITE = 'afterTestSuite',
  BEFORE_FRAMEWORK_SHUTDOWN = 'beforeFrameworkShutdown'
}

// Test Execution Hooks
enum TestHooks {
  BEFORE_TEST = 'beforeTest',
  AFTER_TEST_STEP = 'afterTestStep',
  ON_TEST_FAILURE = 'onTestFailure',
  ON_TEST_SUCCESS = 'onTestSuccess',
  AFTER_TEST = 'afterTest'
}

// ML Training & Detection Hooks
enum MLHooks {
  BEFORE_TRAINING = 'beforeTraining',
  ON_TRAINING_PROGRESS = 'onTrainingProgress',
  AFTER_TRAINING = 'afterTraining',
  BEFORE_DETECTION = 'beforeDetection',
  AFTER_DETECTION = 'afterDetection'
}

// Example Hook Usage
class CustomLoggingPlugin {
  initialize(): void {
    hookManager.registerHook(TestHooks.ON_TEST_FAILURE, async (context, error) => {
      await this.logTestFailure(context, error);
      await this.notifyTeam(context, error);
    });
    
    hookManager.registerHook(MLHooks.AFTER_TRAINING, async (context, modelInfo) => {
      await this.trackModelPerformance(modelInfo);
      await this.updateModelRegistry(modelInfo);
    });
  }
}
```

### Configuration Extension System:

```typescript
interface ConfigurationStrategy {
  name: string;
  priority: number;
  applies(environment: string, context: ConfigContext): boolean;
  loadConfig(baseConfig: BaseConfig): Promise<Partial<BaseConfig>>;
}

class EnvironmentConfigStrategy implements ConfigurationStrategy {
  name = 'environment';
  priority = 100;
  
  applies(environment: string): boolean {
    return ['development', 'staging', 'production'].includes(environment);
  }
  
  async loadConfig(baseConfig: BaseConfig): Promise<Partial<BaseConfig>> {
    const envConfig = await this.loadEnvironmentConfig(process.env.NODE_ENV);
    return this.mergeConfigs(baseConfig, envConfig);
  }
}

class FeatureFlagConfigStrategy implements ConfigurationStrategy {
  name = 'feature-flags';
  priority = 200;
  
  async loadConfig(baseConfig: BaseConfig): Promise<Partial<BaseConfig>> {
    const flags = await this.fetchFeatureFlags();
    return this.applyFeatureFlags(baseConfig, flags);
  }
}

class ConfigurationManager {
  private strategies: ConfigurationStrategy[] = [];
  
  addStrategy(strategy: ConfigurationStrategy): void {
    this.strategies.push(strategy);
    this.strategies.sort((a, b) => a.priority - b.priority);
  }
  
  async buildConfiguration(environment: string, context: ConfigContext): Promise<BaseConfig> {
    let config = this.getBaseConfiguration();
    
    for (const strategy of this.strategies) {
      if (strategy.applies(environment, context)) {
        const strategyConfig = await strategy.loadConfig(config);
        config = this.mergeConfigs(config, strategyConfig);
      }
    }
    
    return this.validateConfiguration(config);
  }
}
```

### Plugin Development Workflow:

```typescript
// Plugin Scaffolding CLI
class PluginScaffolder {
  async generatePlugin(options: PluginOptions): Promise<string> {
    const templatePath = this.getTemplate(options.type);
    const pluginPath = await this.createPluginDirectory(options.name);
    
    await this.copyTemplate(templatePath, pluginPath);
    await this.updateTemplateVariables(pluginPath, options);
    await this.installDependencies(pluginPath);
    
    return pluginPath;
  }
  
  private getTemplate(pluginType: PluginType): string {
    const templates = {
      detector: './templates/detector-plugin',
      element: './templates/element-plugin',
      service: './templates/service-plugin',
      tool: './templates/tool-plugin'
    };
    
    return templates[pluginType] || templates.detector;
  }
}

// Plugin Testing Utilities
class PluginTestHelper {
  createMockFramework(): MockFramework {
    return new MockFramework({
      registry: new MockRegistry(),
      hookManager: new MockHookManager(),
      configManager: new MockConfigManager()
    });
  }
  
  async testDetectorPlugin(plugin: DetectorPlugin, testCases: DetectorTestCase[]): Promise<TestResults> {
    const results: TestResults = { passed: 0, failed: 0, errors: [] };
    
    for (const testCase of testCases) {
      try {
        const result = await plugin.detect(testCase.imageData, testCase.config);
        const isCorrect = this.validateResult(result, testCase.expected);
        
        if (isCorrect) {
          results.passed++;
        } else {
          results.failed++;
          results.errors.push({
            testCase: testCase.name,
            expected: testCase.expected,
            actual: result
          });
        }
      } catch (error) {
        results.failed++;
        results.errors.push({
          testCase: testCase.name,
          error: error.message
        });
      }
    }
    
    return results;
  }
}
```

### Plugin Security & Validation:

```typescript
interface SecurityPolicy {
  networkAccess: NetworkAccessPolicy;
  fileSystemAccess: FileSystemAccessPolicy;
  processSpawning: ProcessSpawningPolicy;
  memoryLimits: MemoryLimitsPolicy;
  apiRateLimits: ApiRateLimitsPolicy;
}

class PluginSandbox {
  private policy: SecurityPolicy;
  
  constructor(policy: SecurityPolicy) {
    this.policy = policy;
  }
  
  async executePlugin(plugin: BasePlugin, operation: string, args: any[]): Promise<any> {
    // Create isolated execution context
    const context = await this.createIsolatedContext();
    
    // Apply security constraints
    await this.applySecurityPolicy(context, this.policy);
    
    // Monitor resource usage
    const monitor = new ResourceMonitor();
    monitor.start();
    
    try {
      // Execute plugin operation
      const result = await context.execute(plugin, operation, args);
      
      // Validate result
      await this.validateResult(result, operation);
      
      return result;
    } finally {
      // Cleanup and monitoring
      const usage = monitor.stop();
      await this.logResourceUsage(plugin.name, usage);
      await context.cleanup();
    }
  }
  
  private async applySecurityPolicy(context: IsolatedContext, policy: SecurityPolicy): Promise<void> {
    // Network restrictions
    if (policy.networkAccess.restricted) {
      context.restrictNetworkAccess(policy.networkAccess.allowedDomains);
    }
    
    // File system restrictions
    if (policy.fileSystemAccess.restricted) {
      context.restrictFileSystemAccess(policy.fileSystemAccess.allowedPaths);
    }
    
    // Memory limits
    context.setMemoryLimit(policy.memoryLimits.maxHeapSize);
    
    // Process spawning restrictions
    if (!policy.processSpawning.allowed) {
      context.disableProcessSpawning();
    }
  }
}

class PluginValidator {
  async validatePlugin(plugin: BasePlugin): Promise<ValidationReport> {
    const report: ValidationReport = {
      isValid: true,
      errors: [],
      warnings: [],
      securityIssues: []
    };
    
    // Interface compliance check
    await this.validateInterface(plugin, report);
    
    // Security scan
    await this.scanForSecurityIssues(plugin, report);
    
    // Performance validation
    await this.validatePerformance(plugin, report);
    
    // Dependency check
    await this.validateDependencies(plugin, report);
    
    return report;
  }
}
```

### Plugin Ecosystem Examples:

```typescript
// Community Plugin Example
class AccessibilityPlugin implements DetectorPlugin {
  name = 'accessibility-detector';
  version = '2.1.0';
  detectionTypes = ['accessibility', 'a11y', 'wcag'];
  
  async detect(imageData: Buffer, config: A11yConfig): Promise<ValidationResult> {
    const violations = await this.scanForA11yViolations(imageData, config);
    
    return {
      isValid: violations.length === 0,
      confidence: this.calculateConfidence(violations),
      anomalies: violations.map(v => this.violationToAnomaly(v)),
      metadata: {
        wcagLevel: config.wcagLevel,
        violationCount: violations.length,
        scanDuration: this.scanDuration
      }
    };
  }
}

// Enterprise Plugin Example
class JiraIntegrationPlugin implements ReporterPlugin {
  name = 'jira-reporter';
  version = '1.5.2';
  
  async generateReport(results: TestResults, config: JiraConfig): Promise<void> {
    const failures = results.filter(r => !r.passed);
    
    for (const failure of failures) {
      const existingIssue = await this.findExistingIssue(failure);
      
      if (existingIssue) {
        await this.updateIssue(existingIssue, failure);
      } else {
        await this.createIssue(failure, config);
      }
    }
  }
}

// Vendor Plugin Example
class SalesforceTestingPlugin implements ServicePlugin {
  serviceName = 'salesforce';
  
  createClient(config: SalesforceConfig): SalesforceClient {
    return new SalesforceClient({
      instanceUrl: config.instanceUrl,
      accessToken: config.accessToken,
      apiVersion: config.apiVersion || '58.0'
    });
  }
  
  getMockTemplates(): MockTemplate[] {
    return [
      {
        endpoint: '/services/data/v58.0/sobjects/Account',
        method: 'POST',
        response: { id: '001XX000004TLP2', success: true }
      }
    ];
  }
}
```

## Demo Opportunities:
1. Live development of a simple detector plugin
2. Demonstrate plugin registration and discovery
3. Show hook system in action during test execution
4. Walk through plugin security validation
5. Create custom element plugin for domain-specific testing

## Q&A Preparation:
- **Plugin Performance**: How to optimize plugin performance and avoid framework slowdown
- **Security Model**: Details of plugin sandboxing and security restrictions
- **Plugin Dependencies**: How to handle plugin dependencies and version conflicts
- **Plugin Distribution**: Strategies for distributing and updating plugins
- **Custom Hook Development**: How to create custom lifecycle hooks for specific needs
- **Plugin Testing**: Best practices for testing plugins in isolation and integration
- **Backward Compatibility**: How plugin API changes are managed across framework versions

```mermaid
flowchart TD
    subgraph "Plugin Registry & Discovery"
        direction TB
        
        subgraph "Framework Registry"
            FR1[FrameworkRegistry<br/>🏭 Central Plugin Manager]
            FR2[Plugin Discovery<br/>🔍 Auto-detect Plugins]
            FR3[Dependency Resolution<br/>🔗 Plugin Dependencies]
            FR4[Lifecycle Management<br/>⚙️ Load/Unload/Update]
            FR5[Version Compatibility<br/>📦 Plugin Versioning]
            
            FR1 --> FR2 --> FR3 --> FR4 --> FR5
        end
        
        subgraph "Plugin Types"
            PT1[Detector Plugins<br/>🔍 Custom Detection Algorithms]
            PT2[Trainer Plugins<br/>🧠 Custom Training Methods]
            PT3[Element Plugins<br/>🎯 Domain-specific Elements]
            PT4[Service Plugins<br/>🌐 API Integrations]
            PT5[Tool Plugins<br/>🔧 Infrastructure Tools]
            PT6[Reporter Plugins<br/>📊 Custom Report Formats]
        end
    end

    subgraph "Plugin Interface Examples"
        direction TB
        
        subgraph "Detector Plugin Interface"
            DPI1["interface DetectorPlugin {<br/>  name: string<br/>  version: string<br/>  detect(image, config): ValidationResult<br/>  supports(type): boolean<br/>}"]
        end
        
        subgraph "Element Plugin Interface"
            EPI1["interface ElementPlugin {<br/>  elementType: string<br/>  create(page, selector): BaseElement<br/>  getActions(): Action[]<br/>  validate(element): boolean<br/>}"]
        end
        
        subgraph "Service Plugin Interface"
            SPI1["interface ServicePlugin {<br/>  serviceName: string<br/>  createClient(config): ServiceClient<br/>  getMockTemplates(): MockTemplate[]<br/>  healthCheck(): Promise&lt;boolean&gt;<br/>}"]
        end
    end

    subgraph "Plugin Implementation Examples"
        direction LR
        
        subgraph "OCR Detector Plugin"
            CDP1[OCRDetector<br/>📝 Text Recognition]
            CDP2[Capabilities:<br/>• Text extraction<br/>• Font validation<br/>• Language detection]
            CDP3[Usage:<br/>registry.registerDetector<br/>new OCRDetector]
            CDP1 --> CDP2 --> CDP3
        end
        
        subgraph "DataTable Element Plugin"
            CEP1[DataTableElement<br/>📊 Table Interactions]
            CEP2[Actions:<br/>• sortByColumn<br/>• filterRows<br/>• getCellValue]
            CEP3[Usage:<br/>page.registerElement<br/>'dataTable', DataTableElement]
            CEP1 --> CEP2 --> CEP3
        end
        
        subgraph "Stripe Service Plugin"
            CSP1[StripePayment<br/>💳 Payment Processing]
            CSP2[Endpoints:<br/>• /charges<br/>• /customers<br/>• /subscriptions]
            CSP3[Usage:<br/>services.registerService<br/>'stripe', StripePayment]
            CSP1 --> CSP2 --> CSP3
        end
    end

    subgraph "Hook System & Lifecycle Events"
        direction TB
        
        subgraph "Global Framework Hooks"
            GH1[beforeFrameworkInit<br/>🚀 Framework Startup]
            GH2[afterFrameworkInit<br/>✅ Ready for Tests]
            GH3[beforeTestSuite<br/>🏁 Suite Preparation]
            GH4[afterTestSuite<br/>📊 Suite Cleanup]
            GH5[beforeFrameworkShutdown<br/>🛑 Graceful Shutdown]
        end
        
        subgraph "Test Execution Hooks"
            TH1[beforeTest<br/>🧪 Test Setup]
            TH2[afterTestStep<br/>👣 Step Completion]
            TH3[onTestFailure<br/>❌ Failure Handling]
            TH4[onTestSuccess<br/>✅ Success Handling]
            TH5[afterTest<br/>🏁 Test Cleanup]
        end
        
        subgraph "ML Training & Detection Hooks"
            MLH1[beforeTraining<br/>🧠 Training Preparation]
            MLH2[onTrainingProgress<br/>📈 Progress Updates]
            MLH3[afterTraining<br/>💾 Model Saved]
            MLH4[beforeDetection<br/>🔍 Validation Setup]
            MLH5[afterDetection<br/>📊 Results Available]
        end
    end

    subgraph "Configuration Extension System"
        direction TB
        
        subgraph "Environment-based Configuration"
            ES1[BaseConfig<br/>📋 Default Settings]
            ES2[DevelopmentConfig<br/>🛠️ Dev Overrides]
            ES3[StagingConfig<br/>🧪 Staging Overrides]
            ES4[ProductionConfig<br/>🚀 Prod Overrides]
            ES5[PluginConfig<br/>🔌 Plugin-specific Settings]
        end
        
        subgraph "Dynamic Configuration Features"
            DC1[Runtime Config Updates<br/>🔄 Hot Reloading]
            DC2[Feature Flags<br/>🎛️ Toggle Functionality]
            DC3[AB Config Testing<br/>🧪 Config Experiments]
            DC4[User-specific Config<br/>👤 Personalization]
            DC5[Config Validation<br/>✅ Schema Checking]
        end
    end

    subgraph "Plugin Development Workflow"
        direction TB
        
        PDW1[Plugin Scaffolding<br/>🏗️ Generate Template]
        PDW2[Interface Implementation<br/>💻 Code Required Methods]
        PDW3[Local Testing<br/>🧪 Unit & Integration Tests]
        PDW4[Plugin Packaging<br/>📦 Build & Bundle]
        PDW5[Registry Publication<br/>📤 Publish to Registry]
        PDW6[Installation & Usage<br/>⬇️ npm install & configure]
        
        PDW1 --> PDW2 --> PDW3 --> PDW4 --> PDW5 --> PDW6
    end

    subgraph "Development Tools & Support"
        direction LR
        
        DT1[Plugin CLI<br/>⚡ Scaffolding Tool]
        DT2[TypeScript Definitions<br/>📝 Type Support]
        DT3[Testing Utilities<br/>🧪 Plugin Test Helpers]
        DT4[Documentation Generator<br/>📚 Auto-generated Docs]
        DT5[Validation Tools<br/>✅ Interface Compliance]
    end

    subgraph "Plugin Ecosystem Examples"
        direction TB
        
        subgraph "Community Plugins"
            CP1[accessibility-plugin<br/>♿ A11y Testing]
            CP2[performance-plugin<br/>⚡ Perf Monitoring]
            CP3[security-plugin<br/>🛡️ Security Scans]
            CP4[mobile-plugin<br/>📱 Mobile Testing]
        end
        
        subgraph "Enterprise Plugins"
            EP1[jira-integration<br/>🎫 Issue Tracking]
            EP2[datadog-monitoring<br/>📊 APM Integration]
            EP3[okta-auth<br/>🔐 SSO Authentication]
            EP4[jenkins-cicd<br/>🔧 CI/CD Integration]
        end
        
        subgraph "Vendor Plugins"
            VP1[aws-services<br/>☁️ AWS Integration]
            VP2[azure-cloud<br/>🌐 Azure Services]
            VP3[salesforce-crm<br/>⭐ CRM Testing]
            VP4[shopify-commerce<br/>🛍️ E-commerce Testing]
        end
    end

    subgraph "Plugin Security & Validation"
        direction TB
        
        PSV1[Plugin Sandboxing<br/>🏰 Isolated Execution]
        PSV2[Permission System<br/>🔐 Access Control]
        PSV3[Code Signing<br/>✍️ Verified Plugins]
        PSV4[Vulnerability Scanning<br/>🔍 Security Checks]
        PSV5[Runtime Monitoring<br/>👁️ Behavior Analysis]
        
        PSV1 --> PSV2 --> PSV3 --> PSV4 --> PSV5
    end

    subgraph "Security Policy Examples"
        direction LR
        
        SP1[Network Access<br/>🌐 Restricted Domains]
        SP2[File System Access<br/>📁 Limited Paths]
        SP3[Process Spawning<br/>⚡ Controlled Execution]
        SP4[Memory Limits<br/>🧠 Resource Constraints]
        SP5[API Rate Limits<br/>🚦 Throttling Rules]
    end

    %% Plugin Types connect to Registry
    PT1 --> FR1
    PT2 --> FR1
    PT3 --> FR1
    PT4 --> FR1
    PT5 --> FR1
    PT6 --> FR1

    %% Interfaces implemented by Examples
    DPI1 --> CDP1
    EPI1 --> CEP1
    SPI1 --> CSP1

    %% Hook system supports Development
    GH5 --> PDW1
    TH5 --> PDW3
    MLH5 --> PDW3

    %% Configuration flows to Dynamic features
    ES1 --> ES2
    ES1 --> ES3
    ES1 --> ES4
    ES1 --> ES5
    ES5 --> DC1
    DC5 --> PDW4

    %% Development Tools support Workflow
    DT1 --> PDW1
    DT2 --> PDW2
    DT3 --> PDW3
    DT4 --> PDW5
    DT5 --> PDW4

    %% Workflow leads to Ecosystem
    PDW6 --> CP1
    PDW6 --> EP1
    PDW6 --> VP1

    %% Security applies to all Plugin types
    PSV1 --> CP1
    PSV1 --> EP1
    PSV1 --> VP1

    %% Security Policies enforce Security system
    SP1 --> PSV2
    SP2 --> PSV2
    SP3 --> PSV2
    SP4 --> PSV2
    SP5 --> PSV2

    %% Styling
    classDef registry fill:#e3f2fd,stroke:#1565c0,stroke-width:2px
    classDef interfaces fill:#f3e5f5,stroke:#7b1fa2,stroke-width:2px
    classDef implementations fill:#e8f5e8,stroke:#2e7d32,stroke-width:2px
    classDef hooks fill:#fff3e0,stroke:#ef6c00,stroke-width:2px
    classDef config fill:#fce4ec,stroke:#c2185b,stroke-width:2px
    classDef workflow fill:#fff8e1,stroke:#f57f17,stroke-width:2px
    classDef tools fill:#f1f8e9,stroke:#689f38,stroke-width:2px
    classDef ecosystem fill:#e0f2f1,stroke:#00695c,stroke-width:2px
    classDef security fill:#ffebee,stroke:#d32f2f,stroke-width:2px

    %% Apply styles
    class FR1,FR2,FR3,FR4,FR5,PT1,PT2,PT3,PT4,PT5,PT6 registry
    class DPI1,EPI1,SPI1 interfaces
    class CDP1,CDP2,CDP3,CEP1,CEP2,CEP3,CSP1,CSP2,CSP3 implementations
    class GH1,GH2,GH3,GH4,GH5,TH1,TH2,TH3,TH4,TH5,MLH1,MLH2,MLH3,MLH4,MLH5 hooks
    class ES1,ES2,ES3,ES4,ES5,DC1,DC2,DC3,DC4,DC5 config
    class PDW1,PDW2,PDW3,PDW4,PDW5,PDW6 workflow
    class DT1,DT2,DT3,DT4,DT5 tools
    class CP1,CP2,CP3,CP4,EP1,EP2,EP3,EP4,VP1,VP2,VP3,VP4 ecosystem
    class PSV1,PSV2,PSV3,PSV4,PSV5,SP1,SP2,SP3,SP4,SP5 security
```

```markdown

```
---

# UI Component Composition: Pages, Partials & Elements
**Title:** "Reusable UI Architecture Patterns"

## Script:
"One of the key architectural decisions in our framework is how we handle UI component reuse. Traditional page objects suffer from duplication - the same navigation bar gets implemented in every page class. We solve this with a three-tier composition pattern.

*show architecture diagram*

**Elements** are the atomic building blocks - buttons, inputs, dropdowns. But we go further and create composite elements like `ComboBoxElement` that encapsulate complex interactions. These elements are completely reusable across any page or partial.

**Partials** are reusable UI sections - navigation bars, footers, product galleries. A `NavigationPartial` can be used in HomePage, ProductPage, and CheckoutPage without duplication.

**Pages** compose partials and elements to create complete page representations. The beauty is that when the navigation bar changes, we update one partial and all pages automatically get the change.

This creates a hierarchical composition where complexity is managed through abstraction layers, and reuse is maximized through well-defined interfaces."

## Key Technical Points:

### Three-Tier Architecture:

```typescript
// Base Element - Atomic UI Component
export abstract class BaseElement {
  protected page: Page;
  protected selector: string;
  protected locator: Locator;

  constructor(page: Page, selector: string) {
    this.page = page;
    this.selector = selector;
    this.locator = page.locator(selector);
  }

  // Common element operations
  async click(): Promise<void> { await this.locator.click(); }
  async isVisible(): Promise<boolean> { return await this.locator.isVisible(); }
  async getText(): Promise<string> { return await this.locator.textContent() || ''; }
}

// Composite Element - Complex UI Component
export class ComboBoxElement extends BaseElement {
  private dropdownTrigger: Locator;
  private optionsList: Locator;
  private searchInput: Locator;

  constructor(page: Page, selector: string) {
    super(page, selector);
    this.dropdownTrigger = this.locator.locator('[data-testid="dropdown-trigger"]');
    this.optionsList = this.locator.locator('[data-testid="options-list"]');
    this.searchInput = this.locator.locator('[data-testid="search-input"]');
  }

  async selectOption(optionText: string): Promise<void> {
    await this.open();
    await this.searchInput.fill(optionText);
    await this.optionsList.locator(`text=${optionText}`).click();
  }

  async selectByValue(value: string): Promise<void> {
    await this.open();
    await this.optionsList.locator(`[data-value="${value}"]`).click();
  }

  async getSelectedValue(): Promise<string> {
    return await this.dropdownTrigger.getAttribute('data-selected-value') || '';
  }

  async getAvailableOptions(): Promise<string[]> {
    await this.open();
    const options = await this.optionsList.locator('[data-value]').all();
    return Promise.all(options.map(option => option.textContent() || ''));
  }

  async search(searchTerm: string): Promise<string[]> {
    await this.open();
    await this.searchInput.fill(searchTerm);
    
    // Wait for filtered results
    await this.page.waitForTimeout(300);
    
    const visibleOptions = await this.optionsList.locator('[data-value]:visible').all();
    return Promise.all(visibleOptions.map(option => option.textContent() || ''));
  }

  private async open(): Promise<void> {
    const isOpen = await this.optionsList.isVisible();
    if (!isOpen) {
      await this.dropdownTrigger.click();
      await this.optionsList.waitFor({ state: 'visible' });
    }
  }

  async close(): Promise<void> {
    const isOpen = await this.optionsList.isVisible();
    if (isOpen) {
      await this.page.keyboard.press('Escape');
      await this.optionsList.waitFor({ state: 'hidden' });
    }
  }
}
```

### Partial Pattern - Reusable UI Sections:

```typescript
// Navigation Partial - Reused across multiple pages
export class NavigationPartial {
  private page: Page;
  private containerSelector: string;
  
  // Composed elements
  private logoLink: LinkElement;
  private searchBox: ComboBoxElement;
  private userMenu: DropdownElement;
  private cartButton: ButtonElement;
  private mainNavigation: NavigationMenuElement;

  constructor(page: Page, containerSelector: string = '[data-testid="main-navigation"]') {
    this.page = page;
    this.containerSelector = containerSelector;
    this.initializeElements();
  }

  private initializeElements(): void {
    this.logoLink = new LinkElement(this.page, `${this.containerSelector} [data-testid="logo-link"]`);
    this.searchBox = new ComboBoxElement(this.page, `${this.containerSelector} [data-testid="search-box"]`);
    this.userMenu = new DropdownElement(this.page, `${this.containerSelector} [data-testid="user-menu"]`);
    this.cartButton = new ButtonElement(this.page, `${this.containerSelector} [data-testid="cart-button"]`);
    this.mainNavigation = new NavigationMenuElement(this.page, `${this.containerSelector} [data-testid="main-nav"]`);
  }

  // High-level navigation actions
  async searchForProduct(query: string): Promise<void> {
    await this.searchBox.selectOption(query);
  }

  async navigateToCategory(categoryName: string): Promise<void> {
    await this.mainNavigation.selectCategory(categoryName);
  }

  async openUserProfile(): Promise<void> {
    await this.userMenu.select('Profile');
  }

  async openCart(): Promise<void> {
    await this.cartButton.click();
  }

  async getCartItemCount(): Promise<number> {
    const countText = await this.cartButton.getAttribute('data-item-count');
    return parseInt(countText || '0', 10);
  }

  // Validation methods
  async isUserLoggedIn(): Promise<boolean> {
    return await this.userMenu.isVisible();
  }

  async getAvailableCategories(): Promise<string[]> {
    return await this.mainNavigation.getCategories();
  }
}

// Product Gallery Partial - Reused in multiple product-related pages
export class ProductGalleryPartial {
  private page: Page;
  private containerSelector: string;
  
  // Composed elements
  private mainImage: ImageElement;
  private thumbnailList: ThumbnailListElement;
  private zoomButton: ButtonElement;
  private fullscreenButton: ButtonElement;

  constructor(page: Page, containerSelector: string = '[data-testid="product-gallery"]') {
    this.page = page;
    this.containerSelector = containerSelector;
    this.initializeElements();
  }

  private initializeElements(): void {
    this.mainImage = new ImageElement(this.page, `${this.containerSelector} [data-testid="main-image"]`);
    this.thumbnailList = new ThumbnailListElement(this.page, `${this.containerSelector} [data-testid="thumbnails"]`);
    this.zoomButton = new ButtonElement(this.page, `${this.containerSelector} [data-testid="zoom-button"]`);
    this.fullscreenButton = new ButtonElement(this.page, `${this.containerSelector} [data-testid="fullscreen-button"]`);
  }

  async selectImage(index: number): Promise<void> {
    await this.thumbnailList.selectThumbnail(index);
    await this.mainImage.waitForImageLoad();
  }

  async getCurrentImageSrc(): Promise<string> {
    return await this.mainImage.getSrc();
  }

  async getTotalImages(): Promise<number> {
    return await this.thumbnailList.getImageCount();
  }

  async enableZoom(): Promise<void> {
    await this.zoomButton.click();
  }

  async enterFullscreen(): Promise<void> {
    await this.fullscreenButton.click();
  }
}
```

### Page Composition - Using Partials and Elements:

```typescript
export class HomePage extends BasePage {
  containerSelector = '[data-testid="home-page"]';
  path = '/';

  // Partials - Reused components
  private navigation: NavigationPartial;
  private footer: FooterPartial;
  private hero: HeroSectionPartial;

  // Page-specific elements
  private featuredProductsCarousel: CarouselElement;
  private newsletterSignup: FormElement;
  private categoryGrid: CategoryGridElement;

  constructor(page: Page, site: BaseSite) {
    super(page, site);
    
    // Initialize reusable partials
    this.navigation = new NavigationPartial(page);
    this.footer = new FooterPartial(page);
    this.hero = new HeroSectionPartial(page, '[data-testid="hero-section"]');
    
    this.initializeElements();
  }

  protected initializeElements(): void {
    // Register page-specific elements
    this.registerElement('featuredCarousel', CarouselElement, '[data-testid="featured-products"]');
    this.registerElement('newsletterForm', FormElement, '[data-testid="newsletter-signup"]');
    this.registerElement('categoryGrid', CategoryGridElement, '[data-testid="category-grid"]');
  }

  // Navigation delegation to partial
  async searchForProduct(query: string): Promise<void> {
    await this.navigation.searchForProduct(query);
  }

  async navigateToCategory(categoryName: string): Promise<void> {
    await this.navigation.navigateToCategory(categoryName);
  }

  // Page-specific functionality
  async selectFeaturedProduct(index: number): Promise<void> {
    const carousel = this.getElement<CarouselElement>('featuredCarousel');
    await carousel.selectSlide(index);
  }

  async signUpForNewsletter(email: string): Promise<void> {
    const form = this.getElement<FormElement>('newsletterForm');
    await form.fillField('email', email);
    await form.submit();
  }

  async selectCategory(categoryName: string): Promise<void> {
    const grid = this.getElement<CategoryGridElement>('categoryGrid');
    await grid.selectCategory(categoryName);
  }
}

export class ProductPage extends BasePage {
  containerSelector = '[data-testid="product-page"]';
  path = '/product/:id';

  // Shared partials - Same navigation as HomePage
  private navigation: NavigationPartial;
  private footer: FooterPartial;
  private productGallery: ProductGalleryPartial;  // Reused in multiple product pages
  private relatedProducts: RelatedProductsPartial;

  // Page-specific elements
  private productInfo: ProductInfoElement;
  private addToCartButton: ButtonElement;
  private quantitySelector: ComboBoxElement;  // Reusing our custom ComboBox
  private reviewsSection: ReviewsSectionElement;

  constructor(page: Page, site: BaseSite) {
    super(page, site);
    
    // Same navigation partial as HomePage
    this.navigation = new NavigationPartial(page);
    this.footer = new FooterPartial(page);
    this.productGallery = new ProductGalleryPartial(page);
    this.relatedProducts = new RelatedProductsPartial(page);
    
    this.initializeElements();
  }

  protected initializeElements(): void {
    this.registerElement('productInfo', ProductInfoElement, '[data-testid="product-info"]');
    this.registerElement('addToCartButton', ButtonElement, '[data-testid="add-to-cart"]');
    this.registerElement('quantitySelector', ComboBoxElement, '[data-testid="quantity-selector"]');
    this.registerElement('reviewsSection', ReviewsSectionElement, '[data-testid="reviews"]');
  }

  // Navigation delegation (same as HomePage)
  async searchForProduct(query: string): Promise<void> {
    await this.navigation.searchForProduct(query);
  }

  // Gallery delegation
  async selectProductImage(index: number): Promise<void> {
    await this.productGallery.selectImage(index);
  }

  // Page-specific functionality using reusable elements
  async selectQuantity(quantity: number): Promise<void> {
    const selector = this.getElement<ComboBoxElement>('quantitySelector');
    await selector.selectByValue(quantity.toString());
  }

  async addToCart(): Promise<void> {
    const addButton = this.getElement<ButtonElement>('addToCartButton');
    await addButton.click();
  }

  async getProductPrice(): Promise<string> {
    const info = this.getElement<ProductInfoElement>('productInfo');
    return await info.getPrice();
  }
}
```

### Element Reuse Examples:

```typescript
// The ComboBoxElement can be used anywhere
export class CheckoutPage extends BasePage {
  private shippingMethodSelector: ComboBoxElement;
  private countrySelector: ComboBoxElement;
  private stateSelector: ComboBoxElement;

  protected initializeElements(): void {
    // Same ComboBoxElement used for different purposes
    this.registerElement('shippingMethod', ComboBoxElement, '[data-testid="shipping-method"]');
    this.registerElement('country', ComboBoxElement, '[data-testid="country-selector"]');
    this.registerElement('state', ComboBoxElement, '[data-testid="state-selector"]');
  }

  async selectShippingMethod(method: string): Promise<void> {
    await this.shippingMethodSelector.selectOption(method);
  }

  async selectCountry(country: string): Promise<void> {
    await this.countrySelector.selectOption(country);
    // State selector updates based on country selection
    await this.page.waitForTimeout(500); // Wait for dynamic update
  }

  async selectState(state: string): Promise<void> {
    await this.stateSelector.selectOption(state);
  }
}

// Advanced composite element - can be reused anywhere forms appear
export class FormElement extends BaseElement {
  private fields: Map<string, BaseElement> = new Map();
  private submitButton: ButtonElement;
  private resetButton: ButtonElement;

  constructor(page: Page, selector: string) {
    super(page, selector);
    this.submitButton = new ButtonElement(page, `${selector} [type="submit"]`);
    this.resetButton = new ButtonElement(page, `${selector} [type="reset"]`);
    this.discoverFields();
  }

  private async discoverFields(): Promise<void> {
    // Automatically discover form fields
    const inputs = await this.locator.locator('input, select, textarea').all();
    
    for (const input of inputs) {
      const name = await input.getAttribute('name');
      const type = await input.getAttribute('type');
      
      if (name) {
        let element: BaseElement;
        
        if (type === 'select' || await input.evaluate(el => el.tagName === 'SELECT')) {
          element = new SelectElement(this.page, `${this.selector} [name="${name}"]`);
        } else if (type === 'checkbox' || type === 'radio') {
          element = new CheckboxElement(this.page, `${this.selector} [name="${name}"]`);
        } else {
          element = new InputElement(this.page, `${this.selector} [name="${name}"]`);
        }
        
        this.fields.set(name, element);
      }
    }
  }

  async fillField(fieldName: string, value: string): Promise<void> {
    const field = this.fields.get(fieldName);
    if (!field) {
      throw new Error(`Field '${fieldName}' not found in form`);
    }

    if (field instanceof InputElement) {
      await field.type(value);
    } else if (field instanceof SelectElement) {
      await field.selectOption(value);
    } else if (field instanceof CheckboxElement) {
      await field.setChecked(value === 'true');
    }
  }

  async submit(): Promise<void> {
    await this.submitButton.click();
  }

  async reset(): Promise<void> {
    await this.resetButton.click();
  }

  async getFieldValue(fieldName: string): Promise<string> {
    const field = this.fields.get(fieldName);
    if (!field) {
      throw new Error(`Field '${fieldName}' not found in form`);
    }

    if (field instanceof InputElement) {
      return await field.getValue();
    } else if (field instanceof SelectElement) {
      return await field.getSelectedValue();
    } else if (field instanceof CheckboxElement) {
      return (await field.isChecked()).toString();
    }

    return '';
  }
}
```

### Benefits of This Architecture:

**1. Reusability:**
- NavigationPartial used in HomePage, ProductPage, CheckoutPage
- ComboBoxElement used for quantity, shipping, country selection
- FormElement handles any form structure automatically

**2. Maintainability:**
- Change navigation behavior once, affects all pages
- Update ComboBox interaction logic once, works everywhere
- UI changes require updates in single locations

**3. Testability:**
- Each element can be unit tested independently
- Partials can be integration tested in isolation
- Pages focus on composition and business logic

**4. Scalability:**
- New pages easily compose existing partials and elements
- New element types follow established patterns
- Complex UI components are broken into manageable pieces

## Demo Opportunities:
1. Show NavigationPartial being used across multiple pages
2. Demonstrate ComboBoxElement in different contexts (quantity, shipping, country)
3. Live refactoring: Extract repeated UI code into a reusable partial
4. Create a new page that composes existing partials and elements

## Q&A Preparation:
- **Element Granularity**: How to decide when to create a new element vs. using existing ones
- **Partial Scope**: When to create a partial vs. keeping functionality in the page
- **Element Communication**: How elements and partials communicate with their containing pages
- **Dynamic UI**: Handling dynamic content and conditional element presence
- **Performance**: Impact of element abstraction on test execution speed
- **Versioning**: Managing element interface changes across multiple pages

```mermaid
flowchart TD
    subgraph "UI Composition Architecture"
        direction TB
        
        subgraph "Pages Layer (Composition)"
            HP[HomePage<br/>🏠 Landing Page]
            PP[ProductPage<br/>📦 Product Details]
            CP[CheckoutPage<br/>🛒 Purchase Flow]
            SP[SearchPage<br/>🔍 Search Results]
        end
        
        subgraph "Partials Layer (Reusable Sections)"
            direction LR
            
            subgraph "Navigation Partial"
                NAV[NavigationPartial<br/>🧭 Site Navigation]
                NAV_COMP[Components:<br/>• Logo Link<br/>• Search Box<br/>• User Menu<br/>• Cart Button<br/>• Main Navigation]
            end
            
            subgraph "Product Gallery Partial"
                PG[ProductGalleryPartial<br/>🖼️ Image Display]
                PG_COMP[Components:<br/>• Main Image<br/>• Thumbnail List<br/>• Zoom Button<br/>• Fullscreen Button]
            end
            
            subgraph "Footer Partial"
                FOOT[FooterPartial<br/>🦶 Site Footer]
                FOOT_COMP[Components:<br/>• Links Menu<br/>• Social Icons<br/>• Newsletter Form<br/>• Legal Links]
            end
            
            subgraph "Hero Section Partial"
                HERO[HeroSectionPartial<br/>🎯 Main Banner]
                HERO_COMP[Components:<br/>• Background Image<br/>• CTA Button<br/>• Headline Text<br/>• Feature List]
            end
        end
        
        subgraph "Elements Layer (Atomic Components)"
            direction TB
            
            subgraph "Basic Elements"
                BTN[ButtonElement<br/>🔘 Click Actions]
                INP[InputElement<br/>📝 Text Entry]
                LNK[LinkElement<br/>🔗 Navigation]
                IMG[ImageElement<br/>🖼️ Image Display]
            end
            
            subgraph "Composite Elements"
                CB[ComboBoxElement<br/>📋 Dropdown Selection]
                CB_FEATURES[Features:<br/>• Search filtering<br/>• Multi-select<br/>• Option validation<br/>• Keyboard navigation]
                
                FORM[FormElement<br/>📄 Form Handling]
                FORM_FEATURES[Features:<br/>• Auto field discovery<br/>• Validation<br/>• Submit handling<br/>• Field value management]
                
                CAROUSEL[CarouselElement<br/>🎠 Slide Navigation]
                CAROUSEL_FEATURES[Features:<br/>• Slide selection<br/>• Auto-play<br/>• Touch navigation<br/>• Indicator dots]
                
                MENU[NavigationMenuElement<br/>📚 Menu System]
                MENU_FEATURES[Features:<br/>• Multi-level menus<br/>• Hover states<br/>• Mobile responsive<br/>• Accessibility]
            end
        end
    end

    subgraph "Reuse Patterns & Examples"
        direction LR
        
        subgraph "NavigationPartial Reuse"
            NAV_REUSE[NavigationPartial used in:]
            NAV_PAGES[• HomePage - Main navigation<br/>• ProductPage - Same navigation<br/>• CheckoutPage - Consistent header<br/>• SearchPage - Unified experience]
        end
        
        subgraph "ComboBoxElement Reuse"
            CB_REUSE[ComboBoxElement used for:]
            CB_USAGE[• Product quantity selection<br/>• Shipping method choice<br/>• Country/state selection<br/>• Size/color variants<br/>• Filter options<br/>• Search suggestions]
        end
        
        subgraph "FormElement Reuse"
            FORM_REUSE[FormElement used for:]
            FORM_USAGE[• User registration<br/>• Login forms<br/>• Checkout forms<br/>• Contact forms<br/>• Newsletter signup<br/>• Product reviews]
        end
    end

    subgraph "Implementation Benefits"
        direction TB
        
        subgraph "Maintainability"
            MAINT1[Single Source of Truth<br/>🎯 Update once, change everywhere]
            MAINT2[Consistent Behavior<br/>⚙️ Same interaction patterns]
            MAINT3[Reduced Duplication<br/>♻️ DRY principle applied]
        end
        
        subgraph "Testability"
            TEST1[Unit Testing<br/>🧪 Test elements in isolation]
            TEST2[Integration Testing<br/>🔗 Test partial composition]
            TEST3[Page Testing<br/>📄 Test business workflows]
        end
        
        subgraph "Scalability"
            SCALE1[Rapid Development<br/>⚡ Compose new pages quickly]
            SCALE2[Team Collaboration<br/>👥 Parallel development]
            SCALE3[Pattern Library<br/>📚 Reusable component catalog]
        end
    end

    subgraph "Advanced Composition Examples"
        direction TB
        
        subgraph "E-commerce Product Page"
            ECOM_PAGE[ProductPage Composition]
            ECOM_COMP[• NavigationPartial<br/>• BreadcrumbPartial<br/>• ProductGalleryPartial<br/>• ProductInfoPartial<br/>• ReviewsPartial<br/>• RelatedProductsPartial<br/>• FooterPartial]
        end
        
        subgraph "Complex Form Example"
            COMPLEX_FORM[Checkout Form Composition]
            COMPLEX_FORM_COMP[• FormElement container<br/>• ComboBoxElement for shipping<br/>• ComboBoxElement for country<br/>• InputElement for address<br/>• ButtonElement for submit<br/>• ValidationPartial]
        end
        
        subgraph "Dynamic Content"
            DYNAMIC[Search Results Page]
            DYNAMIC_COMP[• NavigationPartial<br/>• SearchFiltersPartial<br/>• ProductGridPartial<br/>• PaginationPartial<br/>• SortingPartial<br/>• FooterPartial]
        end
    end

    %% Page to Partial relationships
    HP --> NAV
    HP --> HERO
    HP --> FOOT
    PP --> NAV
    PP --> PG
    PP --> FOOT
    CP --> NAV
    CP --> FOOT
    SP --> NAV
    SP --> FOOT

    %% Partial to Element relationships
    NAV --> CB
    NAV --> BTN
    NAV --> LNK
    NAV --> MENU
    
    PG --> IMG
    PG --> BTN
    PG --> CAROUSEL
    
    FOOT --> FORM
    FOOT --> LNK
    FOOT --> BTN
    
    HERO --> BTN
    HERO --> IMG

    %% Element composition
    CB --> CB_FEATURES
    FORM --> FORM_FEATURES
    CAROUSEL --> CAROUSEL_FEATURES
    MENU --> MENU_FEATURES

    %% Reuse pattern connections
    NAV --> NAV_REUSE
    NAV_REUSE --> NAV_PAGES
    
    CB --> CB_REUSE
    CB_REUSE --> CB_USAGE
    
    FORM --> FORM_REUSE
    FORM_REUSE --> FORM_USAGE

    %% Benefits connections
    NAV_PAGES --> MAINT1
    CB_USAGE --> TEST1
    FORM_USAGE --> SCALE1

    %% Advanced examples
    ECOM_PAGE --> ECOM_COMP
    COMPLEX_FORM --> COMPLEX_FORM_COMP
    DYNAMIC --> DYNAMIC_COMP

    %% Styling
    classDef pages fill:#e3f2fd,stroke:#1565c0,stroke-width:2px
    classDef partials fill:#f3e5f5,stroke:#7b1fa2,stroke-width:2px
    classDef elements fill:#e8f5e8,stroke:#2e7d32,stroke-width:2px
    classDef composite fill:#fff3e0,stroke:#ef6c00,stroke-width:2px
    classDef reuse fill:#fce4ec,stroke:#c2185b,stroke-width:2px
    classDef benefits fill:#fff8e1,stroke:#f57f17,stroke-width:2px
    classDef examples fill:#e0f2f1,stroke:#00695c,stroke-width:2px
    classDef features fill:#f1f8e9,stroke:#689f38,stroke-width:1px

    %% Apply styles
    class HP,PP,CP,SP pages
    class NAV,PG,FOOT,HERO partials
    class BTN,INP,LNK,IMG elements
    class CB,FORM,CAROUSEL,MENU composite
    class NAV_REUSE,CB_REUSE,FORM_REUSE,NAV_PAGES,CB_USAGE,FORM_USAGE reuse
    class MAINT1,MAINT2,MAINT3,TEST1,TEST2,TEST3,SCALE1,SCALE2,SCALE3 benefits
    class ECOM_PAGE,COMPLEX_FORM,DYNAMIC,ECOM_COMP,COMPLEX_FORM_COMP,DYNAMIC_COMP examples
    class NAV_COMP,PG_COMP,FOOT_COMP,HERO_COMP,CB_FEATURES,FORM_FEATURES,CAROUSEL_FEATURES,MENU_FEATURES features
```

```markdown
Three-Tier Architecture:
🔵 Pages Layer: Complete page compositions (HomePage, ProductPage, CheckoutPage)
🟣 Partials Layer: Reusable UI sections (Navigation, Product Gallery, Footer, Hero)
🟢 Elements Layer: Atomic and composite components (Button, Input, ComboBox, Form)
🔄 Reusability Examples:
NavigationPartial reused across:

HomePage for main navigation
ProductPage for consistent header
CheckoutPage for unified experience

ComboBoxElement reused for:

Product quantity selection
Shipping method choice
Country/state selection
Filter options

FormElement reused for:

User registration
Checkout forms
Newsletter signup
Contact forms

💡 Key Technical Implementations:

Composite Pattern: Complex elements like ComboBox encapsulate multiple interactions
Composition over Inheritance: Pages compose partials rather than inheriting functionality
Single Responsibility: Each element/partial has one clear purpose
Interface Segregation: Clean APIs between layers

🏗️ Architecture Benefits:
Maintainability: Update navigation once, affects all pages
Testability: Unit test elements, integration test partials, workflow test pages
Scalability: Rapid page development through composition
Team Collaboration: Parallel development on different layers
📊 Visual Diagram Shows:

Component Hierarchy: How pages compose partials compose elements
Reuse Patterns: Same components used across multiple contexts
Implementation Benefits: Maintainability, testability, scalability
Real Examples: E-commerce product page, complex forms, dynamic content
```

