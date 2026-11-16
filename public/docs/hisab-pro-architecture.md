# HisabPro — Architecture & Systems Engineering Note

An offline-first Enterprise Resource Planning (ERP) and Point-of-Sale (POS) system engineered for retail and wholesale merchants operating under unreliable network conditions, tight latency budgets, and statutory Indian GST compliance requirements.

---

## 1. Executive Summary & Design Invariants

Retail merchants in tier-2 and tier-3 markets face frequent internet outages, unpredictable power supply, and high-frequency foot traffic during peak hours. Cloud-only SaaS billing tools impose round-trip network latencies of 400ms–2500ms per checkout, risking lost customer sales and database inconsistency during drops.

**HisabPro** was engineered as an **offline-first desktop workstation engine** built with **PyQt6**, **SQLAlchemy 2.0 ORM**, and an embedded **SQLite engine** operating in Write-Ahead Logging (WAL) mode.

```mermaid
flowchart TD
    subgraph UI_Presentation ["Presentation Layer (PyQt6 / QEventLoop)"]
        POS["POS Billing Counter\n(Instant Barcode / Keyboard Grid)"]
        Designer["Invoice Designer\n(Declarative JSON Layouts)"]
        Ledger["Double-Entry Ledger\n(Party Statements)"]
        GSTView["GST Returns\n(GSTR-1 / GSTR-3B Auto-Aggregator)"]
    end

    subgraph Service_Adapter ["Desktop Session & Adapter Layer"]
        SessionHelper["DesktopSessionHelper\n(Scoped Unit-of-Work Context)"]
        EventBus["Global EventBus\n(Decoupled State Mutation Signals)"]
    end

    subgraph Domain_Core ["Domain Engine & Business Logic"]
        InvoiceSvc["Invoice / Sales Engine"]
        StockSvc["Inventory Movement Engine"]
        FinCalc["Authoritative Financial Calculator\n(Fixed-Point Decimal 28)"]
        TaxSvc["GST Tax Splitter\n(CGST+SGST vs IGST)"]
    end

    subgraph Storage_Layer ["Persistence & Storage Layer"]
        Repo["SQLAlchemy 2.0 Repositories"]
        SQLite[("Local SQLite Database\n(WAL Mode + ACID Invariants)")]
        LocalFiles["Rendered Thermal / PDF Spooler\n(Local Disk Cache)"]
    end

    POS --> SessionHelper
    Designer --> SessionHelper
    Ledger --> SessionHelper
    GSTView --> SessionHelper

    SessionHelper --> InvoiceSvc
    SessionHelper --> StockSvc
    InvoiceSvc --> FinCalc
    InvoiceSvc --> TaxSvc
    StockSvc --> Repo
    InvoiceSvc --> Repo

    Repo --> SQLite
    InvoiceSvc --> LocalFiles
    InvoiceSvc -.-> EventBus
    EventBus -.-> POS
    EventBus -.-> Ledger
```

### Core System Invariants
1. **Zero-Latency Checkout**: Sales transactions persist locally within $< 15\text{ ms}$, ensuring zero register queue stutter.
2. **Deterministic GST Arithmetic**: Financial calculation avoids floating-point inaccuracies by enforcing Python's `Decimal` precision throughout tax calculation, item line discounts, and round-offs.
3. **Double-Entry Integrity**: Every invoice, credit sale, vendor purchase, or payment voucher logs immutable debit/credit journal entries.
4. **Single-Binary Offline Delivery**: The software executes as an autonomous Windows executable with no required cloud daemon or web connection.

---

## 2. Layered Subsystem Architecture

The system is decoupled into strict, one-way dependencies:

$$\text{Presentation Layer (PyQt6)} \longrightarrow \text{Desktop Service Adapter} \longrightarrow \text{Domain Business Services} \longrightarrow \text{SQLAlchemy Repositories} \longrightarrow \text{SQLite Engine}$$

### 2.1 Authoritative Precision Financial Calculator
In retail accounting, rounding errors compound rapidly across high-volume transactions. Floating-point IEEE 754 representations introduce floating-point inaccuracies ($0.1 + 0.2 \neq 0.3$).

HisabPro routes all monetary math through a centralized `FinancialCalculator` using standard half-up rounding (`ROUND_HALF_UP`) and strict `Decimal` types:

- **Line Item Subtotal**:
  $$\text{Taxable Value} = (\text{Quantity} \times \text{Unit Rate}) - \text{Discount Amount}$$
- **Intra-State GST Split**:
  $$\text{CGST} = \text{Taxable Value} \times \frac{\text{GST Rate}}{200}, \quad \text{SGST} = \text{Taxable Value} \times \frac{\text{GST Rate}}{200}$$
- **Inter-State GST Application**:
  $$\text{IGST} = \text{Taxable Value} \times \frac{\text{GST Rate}}{100}$$
- **Invoice Net Payable & Currency Round-off**:
  $$\text{Total Invoice} = \sum (\text{Taxable Value} + \text{Taxes}) + \text{Shipping} - \text{Special Discount}$$
  $$\text{Round-Off} = \text{Round}(\text{Total Invoice}, 0) - \text{Total Invoice}$$

```mermaid
sequenceDiagram
    autonumber
    actor Cashier
    participant UI as POS Billing Screen (PyQt6)
    participant Bus as App EventBus
    participant Calc as FinancialCalculator
    participant InvSvc as Invoice Service
    participant Repo as SQLAlchemy Repo
    participant DB as SQLite (WAL)

    Cashier->>UI: Scan Barcode / Select SKU
    UI->>Calc: Calculate Line Tax & Discounts (Decimal)
    Calc-->>UI: Real-time Item Net + Split Taxes
    Cashier->>UI: Submit Payment (Cash / UPI / Due)
    UI->>InvSvc: Process Checkout(Payload)
    InvSvc->>InvSvc: Verify Stock Availability
    InvSvc->>Repo: Create Invoice Record
    InvSvc->>Repo: Decrement SKU Inventory Stock
    InvSvc->>Repo: Write Double-Entry Customer Ledger
    Repo->>DB: ATOMIC COMMIT (WAL Transaction)
    DB-->>Repo: Commit Success
    InvSvc->>Bus: Emit InvoiceSavedEvent & StockChangedEvent
    Bus-->>UI: Update Live Register & Balance
    UI-->>Cashier: Spool Thermal Print / PDF Preview
```

---

## 3. Core Functional Workflows & Modules

### 3.1 POS Billing & High-Speed Checkout
- **Instant Search & Barcode Lookup**: Optimized search queries using SQLite indexing over product titles, barcodes, and HSN codes.
- **Multiple Tender Types**: Mixed settlement supporting simultaneous Cash, UPI QR code generation, Bank Transfer, and Credit (Udhaar).
- **Thermal Receipt Spooling**: Direct printer commands sent via hardware drivers for instantaneous 2-inch and 3-inch slip generation.

### 3.2 Inventory Management & Stock Journals
- **SKU Batch & Expiry Tracking**: Inventory decrements tracked by batch creation dates with FIFO allocation.
- **Audit Trails**: Manual stock corrections generate non-deletable adjustment logs with operator remarks to eliminate shrinkage.

### 3.3 Double-Entry Party Ledgers (Khata / Udhaar)
- **Automatic Reconciliation**: Partial invoice payments automatically reduce outstanding balances while computing interest-free payment terms.
- **WhatsApp Share Statements**: One-click PDF statement generation formatted for instant customer messaging.

### 3.4 Declarative Invoice Template Designer
- **JSON Schema Layouts**: Invoices are structured as declarative JSON nodes specifying column widths, typography sizing, QR placement, and logo anchors.
- **Preview Canvas**: Dynamic rendering engine converting declarative layouts into standard A4, A5, and thermal prints without modifying application source code.

### 3.5 Automated Statutory GST Reporting
- **GSTR-1 Format Outward Supplies**: Automated grouping of B2B (with GSTIN) and B2C transactions with HSN summary tables.
- **GSTR-3B Input Tax Credit (ITC)**: Auto-calculation of eligible tax credits from purchase entries versus tax liability collected from sales.

---

## 4. Database Schema & Data Models

The system architecture organizes data into high-integrity normalized relational models:

```mermaid
erDiagram
    BUSINESS_PROFILE ||--o{ PRODUCT : owns
    BUSINESS_PROFILE ||--o{ CUSTOMER : maintains
    BUSINESS_PROFILE ||--o{ SUPPLIER : maintains
    CUSTOMER ||--o{ INVOICE : billed_to
    CUSTOMER ||--o{ CUSTOMER_LEDGER : balance_records
    SUPPLIER ||--o{ PURCHASE_BILL : issues
    SUPPLIER ||--o{ SUPPLIER_LEDGER : balance_records
    INVOICE ||--|{ INVOICE_ITEM : contains
    PURCHASE_BILL ||--|{ PURCHASE_ITEM : contains
    PRODUCT ||--o{ INVOICE_ITEM : referenced_by
    PRODUCT ||--o{ PURCHASE_ITEM : replenished_by
    PRODUCT ||--o{ STOCK_ADJUSTMENT : tracked_by

    INVOICE {
        uuid id PK
        string invoice_number UK
        date invoice_date
        decimal subtotal
        decimal cgst_total
        decimal sgst_total
        decimal igst_total
        decimal round_off
        decimal grand_total
        string payment_mode
        decimal paid_amount
        decimal due_amount
    }

    PRODUCT {
        uuid id PK
        string name
        string barcode
        string hsn_code
        decimal cost_price
        decimal sale_price
        decimal tax_rate
        decimal current_stock
        decimal min_stock_level
    }
```

---

## 5. Security, Local Encryption & Backup Invariants

1. **Local SQLite File Protection**:
   - AES-256 encrypted database containers utilizing SQLCipher or PBKDF2 derived user keys.
   - Guard rails preventing unauthorized extraction or tampering of sales histories.
2. **Zero-Cloud Air-Gapped Operation**:
   - The desktop runtime operates with 100% feature parity in isolated, air-gapped retail environments.
   - Local automated rolling backups (`.bak` files) triggered at application shutdown, stored across rotated backup folders.
3. **Database Concurrency in Desktop Execution**:
   - Explicit session management using Python context managers (`DesktopSessionHelper`).
   - SQLite WAL mode ensures non-blocking concurrent reads while write commits lock for fractions of a millisecond.

---

## 6. Technical Stack Summary

| Subsystem | Technology Choice | Architecture Rationale |
| :--- | :--- | :--- |
| **GUI Framework** | Python 3.11 + PyQt6 | Native OS widget rendering, hardware-accelerated paint routines, zero webview overhead |
| **Data Layer** | SQLAlchemy 2.0 ORM | Strong Python typing, expressive query builder, declarative data contracts |
| **Embedded DB** | SQLite 3 (WAL mode) | Zero configuration, instantaneous ACID transactions, multi-decade file format stability |
| **Financial Math** | Python `decimal` (prec=28) | Prevents floating-point rounding errors across statutory tax reporting |
| **Packaging** | PyInstaller + Inno Setup | Self-contained Windows `.exe` installer bundling runtime and dependencies |
