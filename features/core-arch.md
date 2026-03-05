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