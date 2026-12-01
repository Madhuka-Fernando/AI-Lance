USE AIFreelanceDB;
GO

-- 1-10 Freelancers, 11-20 Clients, 21-30 Admins, 31-40 Managers
INSERT INTO dbo.Users (FullName, Email, PasswordHash, Phone, AccountStatus, CreatedAt)
VALUES
(N'Nadia Perera',          N'nadia.perera@ailance.lk',        N'$2b$10$mockhash01', N'+94 77 101 2233', N'Active',    '2026-01-12'),
(N'Kasun Wijesinghe',      N'kasun.wijesinghe@ailance.lk',    N'$2b$10$mockhash02', N'+94 71 234 5678', N'Active',    '2026-01-18'),
(N'Aisha Farook',          N'aisha.farook@ailance.lk',        N'$2b$10$mockhash03', N'+94 76 345 6789', N'Active',    '2026-02-02'),
(N'Tharindu Jayawardena',  N'tharindu.j@ailance.lk',          N'$2b$10$mockhash04', N'+94 77 456 7890', N'Active',    '2026-02-14'),
(N'Kavindu Silva',         N'kavindu.silva@ailance.lk',       N'$2b$10$mockhash05', N'+94 71 845 9011', N'Active',    '2026-03-04'),
(N'Dilani Senanayake',     N'dilani.s@ailance.lk',            N'$2b$10$mockhash06', N'+94 70 567 8901', N'Suspended', '2026-03-19'),
(N'Praveen Rajapaksa',     N'praveen.r@ailance.lk',           N'$2b$10$mockhash07', N'+94 77 678 9012', N'Active',    '2026-03-22'),
(N'Shenali Fernando',      N'shenali.f@ailance.lk',           N'$2b$10$mockhash08', N'+94 76 789 0123', N'Active',    '2026-04-01'),
(N'Arjun Subramaniam',     N'arjun.s@ailance.lk',             N'$2b$10$mockhash09', N'+94 77 890 1234', N'Active',    '2026-04-08'),
(N'Malith Bandara',        N'malith.bandara@ailance.lk',      N'$2b$10$mockhash10', N'+94 71 901 2345', N'Active',    '2026-04-15'),
(N'Ruwanthi De Silva',     N'ruwanthi@lankacarehealth.lk',    N'$2b$10$mockhash11', N'+94 11 255 1100', N'Active',    '2026-01-20'),
(N'Tariq Haniffa',         N'tariq@serendibfin.lk',           N'$2b$10$mockhash12', N'+94 77 442 7810', N'Active',    '2026-02-08'),
(N'Hashini Wickramasinghe',N'hashini@colombomart.lk',         N'$2b$10$mockhash13', N'+94 71 112 3344', N'Active',    '2026-03-11'),
(N'Dinesh Karunaratne',    N'dinesh@kelaniops.lk',            N'$2b$10$mockhash14', N'+94 77 911 2345', N'Active',    '2026-04-02'),
(N'Chamari Gunasekara',    N'chamari@ceylonfreight.lk',       N'$2b$10$mockhash15', N'+94 76 998 8776', N'Active',    '2026-04-11'),
(N'Suresh Nadarajah',      N'suresh@lankasolargrid.lk',       N'$2b$10$mockhash16', N'+94 77 700 8712', N'Active',    '2026-04-19'),
(N'Ishara Mendis',         N'ishara@lexcolombo.lk',           N'$2b$10$mockhash17', N'+94 71 612 3456', N'Active',    '2026-05-03'),
(N'Vikram Ratnayake',      N'vikram@vidyapulse.lk',           N'$2b$10$mockhash18', N'+94 70 312 5501', N'Active',    '2026-05-12'),
(N'Nethmi Herath',         N'nethmi@lankatel.lk',             N'$2b$10$mockhash19', N'+94 77 123 4567', N'Active',    '2026-05-20'),
(N'Lahiru Samarasinghe',   N'lahiru@taprobanelabs.lk',        N'$2b$10$mockhash20', N'+94 76 415 5599', N'Active',    '2026-06-01'),
(N'Priya Nadesan',         N'priya.nadesan@ailance.lk',       N'$2b$10$mockhash21', N'+94 77 330 4412', N'Active',    '2026-01-05'),
(N'Chathura Abeysekera',   N'chathura.a@ailance.lk',          N'$2b$10$mockhash22', N'+94 71 654 3210', N'Active',    '2026-01-07'),
(N'Fathima Rizwan',        N'fathima.r@ailance.lk',           N'$2b$10$mockhash23', N'+94 76 555 1200', N'Active',    '2026-01-14'),
(N'Gayan Dissanayake',     N'gayan.d@ailance.lk',             N'$2b$10$mockhash24', N'+94 77 321 4455', N'Active',    '2026-01-22'),
(N'Sanduni Ekanayake',     N'sanduni.e@ailance.lk',           N'$2b$10$mockhash25', N'+94 71 411 2299', N'Active',    '2026-02-01'),
(N'Isuru Pathirana',       N'isuru.p@ailance.lk',             N'$2b$10$mockhash26', N'+94 70 445 6677', N'Active',    '2026-02-10'),
(N'Sonia Ravindran',       N'sonia.r@ailance.lk',             N'$2b$10$mockhash27', N'+94 77 811 2233', N'Active',    '2026-02-18'),
(N'Harsha Wijeratne',      N'harsha.w@ailance.lk',            N'$2b$10$mockhash28', N'+94 76 900 1234', N'Active',    '2026-02-25'),
(N'Bimsara Costa',         N'bimsara.c@ailance.lk',           N'$2b$10$mockhash29', N'+94 71 234 5679', N'Active',    '2026-03-03'),
(N'Nuwan Jayasinghe',      N'nuwan.j@ailance.lk',             N'$2b$10$mockhash30', N'+94 77 514 5501', N'Active',    '2026-03-09'),
(N'Sachini Alwis',         N'sachini.alwis@ailance.lk',       N'$2b$10$mockhash31', N'+94 77 212 5583', N'Active',    '2026-01-03'),
(N'Rohan Fernando',        N'rohan.fernando@ailance.lk',      N'$2b$10$mockhash32', N'+94 76 902 1140', N'Active',    '2026-01-09'),
(N'Chaminda Peris',        N'chaminda.p@ailance.lk',          N'$2b$10$mockhash33', N'+94 71 987 6543', N'Active',    '2026-01-16'),
(N'Kaveesha Gunawardena',  N'kaveesha.g@ailance.lk',          N'$2b$10$mockhash34', N'+94 77 887 6655', N'Active',    '2026-01-25'),
(N'Amal Dharmasena',       N'amal.d@ailance.lk',              N'$2b$10$mockhash35', N'+94 70 123 4567', N'Active',    '2026-02-04'),
(N'Oshadhi Liyanage',      N'oshadhi.l@ailance.lk',           N'$2b$10$mockhash36', N'+94 77 700 9321', N'Active',    '2026-02-12'),
(N'Mayura Nanayakkara',    N'mayura.n@ailance.lk',            N'$2b$10$mockhash37', N'+94 76 602 1234', N'Active',    '2026-02-20'),
(N'Dilantha Peiris',       N'dilantha.p@ailance.lk',          N'$2b$10$mockhash38', N'+94 71 551 2345', N'Active',    '2026-03-01'),
(N'Lihini Weerasinghe',    N'lihini.w@ailance.lk',            N'$2b$10$mockhash39', N'+94 77 739 8765', N'Active',    '2026-03-10'),
(N'Thilak Madushanka',     N'thilak.m@ailance.lk',            N'$2b$10$mockhash40', N'+94 70 201 2345', N'Active',    '2026-03-18');
GO

INSERT INTO dbo.Freelancer (UserID, Bio, HourlyRate, ExperienceYears, PortfolioURL, AvailabilityStatus)
VALUES
(1,  N'Applied ML engineer specializing in tabular forecasting, churn modeling, and production MLOps pipelines.', 95.00,  6, N'https://github.com/nadiaperera-ml',   N'Available'),
(2,  N'LLM systems architect building RAG pipelines, evaluation harnesses, and fine-tuned domain agents.',       130.00, 8, N'https://kasunwijesinghe.lk',          N'Available'),
(3,  N'Computer vision researcher focused on medical imaging segmentation, YOLO detection, and edge models.',    110.00, 5, N'https://aishafarook.dev',             N'Busy'),
(4,  N'NLP specialist experienced in multilingual transformers, entity extraction, and Sinhala/Tamil text search.', 105.00, 7, N'https://tharinduj.lk',             N'Available'),
(5,  N'Data analytics consultant delivering SQL warehouses, anomaly detection, and executive BI dashboards.',    75.00,  4, N'https://kavindusilva.io',             N'Available'),
(6,  N'Deep learning engineer working on PyTorch distributed training and speech-to-text acoustic models.',      115.00, 6, N'https://dilanis.ml',                  N'Unavailable'),
(7,  N'Computer vision engineer deploying real-time optical inspection pipelines on industrial edge GPUs.',      100.00, 5, N'https://praveenr.vision',             N'Available'),
(8,  N'Generative AI engineer focusing on agentic workflows, structured outputs, and safety guardrails.',        125.00, 6, N'https://shenalifernando.ai',          N'Busy'),
(9,  N'Machine learning engineer building credit risk feature stores and low-latency inference APIs.',           90.00,  5, N'https://arjunsubramaniam.dev',        N'Available'),
(10, N'Analytics engineer specializing in demand forecasting, telemetry modeling, and SQL optimization.',        85.00,  4, N'https://malithbandara.data',          N'Available');
GO

INSERT INTO dbo.Client (UserID, OrganizationName, Industry, CompanySize, Website)
VALUES
(11, N'LankaCare Health Systems',   N'Healthcare',    N'200-500', N'https://lankacarehealth.lk'),
(12, N'Serendib Financial Group',   N'FinTech',       N'50-200',  N'https://serendibfin.lk'),
(13, N'ColomboMart Digital',        N'E-Commerce',    N'500+',    N'https://colombomart.lk'),
(14, N'Kelani Industrial Ops',      N'Manufacturing', N'50-200',  N'https://kelaniops.lk'),
(15, N'Ceylon Freight Logistics',   N'Logistics',     N'200-500', N'https://ceylonfreight.lk'),
(16, N'Lanka Solar Grid Energy',    N'Energy',        N'50-200',  N'https://lankasolargrid.lk'),
(17, N'LexColombo LegalTech',       N'Legal',         N'10-50',   N'https://lexcolombo.lk'),
(18, N'VidyaPulse Analytics',       N'EdTech',        N'10-50',   N'https://vidyapulse.lk'),
(19, N'LankaTel Communications',    N'Telecom',       N'500+',    N'https://lankatel.lk'),
(20, N'Taprobane Robotics Labs',    N'Robotics',      N'50-200',  N'https://taprobanelabs.lk');
GO

INSERT INTO dbo.Admin (UserID, AdminLevel, Department)
VALUES
(21, N'Super Admin',      N'Platform Trust & Safety'),
(22, N'Catalog Admin',    N'AI Taxonomy & Quality'),
(23, N'Compliance Admin', N'Verification & KYC'),
(24, N'Support Admin',    N'Dispute Resolution'),
(25, N'Security Admin',   N'Access & Audit Controls'),
(26, N'Catalog Admin',    N'AI Skills Governance'),
(27, N'Billing Admin',    N'Escrow & Payout Ops'),
(28, N'Support Admin',    N'Client Success'),
(29, N'Support Admin',    N'Freelancer Onboarding'),
(30, N'Security Admin',   N'Fraud Prevention');
GO

INSERT INTO dbo.Manager (UserID, ManagementTitle, ReportingRegion)
VALUES
(31, N'VP of Marketplace Operations', N'All Island'),
(32, N'Regional Analytics Lead',      N'Western Province'),
(33, N'Director of Revenue Ops',      N'Colombo Metro'),
(34, N'Central Growth Manager',       N'Central Province'),
(35, N'Southern Operations Manager',  N'Southern Province'),
(36, N'Enterprise Delivery Lead',     N'North Western Province'),
(37, N'Marketplace Quality Manager',  N'Sabaragamuwa Province'),
(38, N'Regional Expansion Manager',   N'Northern Province'),
(39, N'Portfolio Operations Manager', N'Eastern Province'),
(40, N'Commercial Operations Lead',   N'Uva Province');
GO

INSERT INTO dbo.AI_Skill (SkillName, DomainCategory, Description)
VALUES
(N'Scikit-Learn',              N'Machine Learning', N'Classical supervised and unsupervised ML pipelines in Python.'),
(N'XGBoost',                   N'Machine Learning', N'Gradient boosted decision trees for structured tabular data.'),
(N'PyTorch',                   N'Deep Learning',    N'Custom neural architectures, training loops, and GPU optimization.'),
(N'TensorFlow',                N'Deep Learning',    N'End-to-end deep learning model training and TFLite deployment.'),
(N'Hugging Face Transformers', N'NLP',              N'Fine-tuning and inference for encoder and decoder language models.'),
(N'spaCy',                     N'NLP',              N'Industrial named entity recognition and text preprocessing pipelines.'),
(N'OpenCV',                    N'Computer Vision',  N'Image preprocessing, optical flow, and real-time video pipelines.'),
(N'YOLOv8',                    N'Computer Vision',  N'Real-time object detection and instance segmentation models.'),
(N'RAG Architecture',          N'Generative AI',    N'Hybrid vector retrieval, chunking strategies, and grounded generation.'),
(N'LLM Fine-Tuning (LoRA)',    N'Generative AI',    N'Parameter-efficient adaptation of open-weight foundation models.'),
(N'SQL Analytics',             N'Data Analytics',   N'Dimensional modeling, window functions, and analytical query tuning.'),
(N'Time-Series Forecasting',   N'Data Analytics',   N'Demand forecasting and anomaly detection over sequential telemetry.');
GO

INSERT INTO dbo.AI_Service (ServiceName, ServiceCategory, Description)
VALUES
(N'Predictive Model Development',   N'Machine Learning', N'Feature engineering, cross-validation, and deployment of tabular ML models.'),
(N'MLOps & Model Monitoring',       N'Machine Learning', N'Automated retraining pipelines, drift detection, and model registries.'),
(N'Custom Neural Network Training', N'Deep Learning',    N'Architecture design and multi-GPU training for specialized datasets.'),
(N'Edge Model Quantization',        N'Deep Learning',    N'INT8 quantization and ONNX/TensorRT optimization for edge hardware.'),
(N'Document NER & Extraction',      N'NLP',              N'Structured field extraction from contracts, clinical notes, and invoices.'),
(N'Multilingual Sentiment Engine',  N'NLP',              N'High-throughput classification for customer feedback across languages.'),
(N'Automated Defect Inspection',    N'Computer Vision',  N'Camera-based quality assurance models for manufacturing lines.'),
(N'Medical Image Segmentation',     N'Computer Vision',  N'DICOM preprocessing and U-Net segmentation workflows for radiology.'),
(N'Enterprise RAG Implementation',  N'Generative AI',    N'End-to-end document ingestion, vector indexing, and citation-backed search.'),
(N'LLM Evaluation & Guardrails',    N'Generative AI',    N'Automated regression benchmarks, hallucination audits, and safety filters.'),
(N'Executive BI & Data Warehousing',N'Data Analytics',   N'Clean SQL marts, KPI definitions, and automated reporting layers.'),
(N'Anomaly & Demand Forecasting',   N'Data Analytics',   N'Sequential forecasting models for inventory, energy, and telemetry.');
GO

-- Projects 1-4 Open, 5-9 In Progress, 10-14 Completed
INSERT INTO dbo.Project (ClientID, Title, Description, Budget, Deadline, ProjectStatus, PostedDate)
VALUES
(11, N'Clinical Note Entity Extraction Pipeline',       N'Extract medications, dosages, and ICD-10 codes from unstructured outpatient notes with audit logging.',       6500.00,  '2026-12-20', N'Open',        '2026-11-02'),
(13, N'Internal Knowledge Base RAG Assistant',          N'Deploy a citation-grounded retrieval assistant over 45,000 merchandising SOPs and vendor policies.',         9400.00,  '2026-12-30', N'Open',        '2026-11-10'),
(12, N'Credit Underwriting Feature Store Prototype',    N'Design reproducible feature pipelines for SME credit risk scoring with full lineage tracking.',              7600.00,  '2027-01-25', N'Open',        '2026-11-22'),
(17, N'Contract Clause Risk Classifier',                N'Identify non-standard indemnity and termination clauses across enterprise SaaS agreements.',                 5200.00,  '2027-01-12', N'Open',        '2026-11-18'),
(12, N'Real-Time Transaction Fraud Scoring Model',      N'Build a low-latency XGBoost scoring service to flag anomalous card transactions under 40ms.',               8200.00,  '2026-12-15', N'In Progress', '2026-10-14'),
(14, N'Assembly Line Surface Defect Detector',          N'Train and quantize a YOLOv8 vision model to detect micro-cracks on anodized aluminum panels.',              11000.00, '2026-12-18', N'In Progress', '2026-09-25'),
(13, N'Multilingual Product Review Taxonomy',           N'Classify customer reviews in English, Sinhala, and Tamil into 24 defect and satisfaction topics.',         4300.00,  '2026-12-22', N'In Progress', '2026-10-29'),
(19, N'Network Support RAG Copilot',                    N'Build a grounded troubleshooting copilot over telecom incident runbooks and router telemetry.',            9500.00,  '2026-12-28', N'In Progress', '2026-10-20'),
(20, N'Warehouse Forklift Safety Vision Module',        N'Real-time pedestrian proximity detection for autonomous warehouse robotics fleets.',                         7000.00,  '2027-01-05', N'In Progress', '2026-10-25'),
(13, N'SKU Demand Forecasting & Safety Stock Analytics',N'Deliver weekly hierarchical demand forecasts and SQL reporting views across 1,800 active SKUs.',          4800.00,  '2026-10-30', N'Completed',   '2026-09-01'),
(11, N'Radiology Chest X-Ray Triage Classifier',        N'Develop a PyTorch triage classifier to prioritize urgent pulmonary findings for clinician review.',       12500.00, '2026-10-18', N'Completed',   '2026-08-12'),
(14, N'Predictive Maintenance Telemetry Warehouse',     N'Consolidate PLC sensor logs into a normalized SQL analytics layer with rolling failure indicators.',       5900.00,  '2026-11-05', N'Completed',   '2026-09-10'),
(15, N'Route Delay Prediction Engine',                  N'Predict cold-chain shipment delays across island-wide corridors using weather and carrier telemetry.',     7500.00,  '2026-11-12', N'Completed',   '2026-09-18'),
(16, N'Solar Microgrid Load Forecasting Pipeline',      N'Forecast 15-minute solar generation and grid demand intervals for regional battery dispatch.',             5800.00,  '2026-11-15', N'Completed',   '2026-09-22');
GO

INSERT INTO dbo.Proposal (ProjectID, FreelancerID, BidAmount, EstimatedDays, CoverLetter, SubmittedDate, ProposalStatus)
VALUES
(1,  4,  6200.00, 28, N'Built two clinical NER systems using spaCy and BioBERT with deterministic audit trails.',         '2026-11-04', N'Pending'),
(1,  2,  6500.00, 25, N'Can combine structured extraction with schema-constrained validation and evaluation metrics.',     '2026-11-05', N'Pending'),
(2,  2,  9200.00, 30, N'Hybrid BM25 + dense embeddings architecture with strict inline document citations.',              '2026-11-12', N'Pending'),
(2,  8,  9000.00, 32, N'Experienced deploying enterprise RAG assistants with automated faithfulness benchmarks.',         '2026-11-13', N'Pending'),
(3,  1,  7500.00, 32, N'Can architect point-in-time correct credit features with reproducible validation scripts.',       '2026-11-24', N'Pending'),
(4,  9,  5000.00, 18, N'Will deliver a calibrated clause classifier with legal review precision thresholds.',             '2026-11-20', N'Pending'),
(5,  1,  8000.00, 35, N'Experienced with imbalanced fraud datasets, SHAP explainability, and sub-30ms ONNX inference.',   '2026-10-16', N'Accepted'),
(5,  5,  7400.00, 40, N'Can deliver the SQL feature pipeline alongside baseline gradient boosting models.',               '2026-10-17', N'Rejected'),
(6,  3, 10800.00, 42, N'Will train YOLOv8 on augmented defect imagery and export TensorRT weights for edge deployment.',  '2026-09-27', N'Accepted'),
(6,  7, 10500.00, 45, N'Specialized in industrial camera calibration and surface anomaly detection pipelines.',           '2026-09-28', N'Rejected'),
(7,  4,  4200.00, 21, N'Multilingual XLM-RoBERTa classifier tuned for English, Sinhala, and Tamil product reviews.',      '2026-10-31', N'Accepted'),
(8,  2,  9200.00, 28, N'Will index incident runbooks with metadata filtering and latency-tuned retrieval.',               '2026-10-22', N'Accepted'),
(9,  8,  6800.00, 30, N'Will build safety detection with calibrated alert thresholds and edge benchmarking.',             '2026-10-27', N'Accepted'),
(10, 5,  4800.00, 24, N'Built hierarchical SKU forecasting views in SQL Server and Python for retail planners.',          '2026-09-03', N'Accepted'),
(11, 3, 12200.00, 45, N'Specialized in medical DICOM preprocessing and calibrated PyTorch classification models.',        '2026-08-14', N'Accepted'),
(12, 5,  5900.00, 30, N'Can normalize telemetry streams into 3NF tables and indexed analytical views.',                   '2026-09-12', N'Accepted'),
(13, 9,  7400.00, 35, N'Delivered gradient boosted ETA models across Sri Lankan port and regional logistics hubs.',       '2026-09-20', N'Accepted'),
(14, 10, 5600.00, 26, N'Experienced with solar irradiance time-series forecasting and SQL reporting marts.',              '2026-09-24', N'Accepted');
GO

INSERT INTO dbo.Assignment (ProjectID, FreelancerID, StartDate, EndDate, AgreedAmount, AssignmentStatus)
VALUES
(5,  1,  '2026-10-20', NULL,         8000.00,  N'Active'),
(6,  3,  '2026-10-01', NULL,        10800.00,  N'Active'),
(7,  4,  '2026-11-03', NULL,         4200.00,  N'Active'),
(8,  2,  '2026-10-25', NULL,         9200.00,  N'Active'),
(9,  8,  '2026-10-30', NULL,         6800.00,  N'Active'),
(10, 5,  '2026-09-06', '2026-10-28', 4800.00,  N'Completed'),
(11, 3,  '2026-08-18', '2026-10-15',12200.00,  N'Completed'),
(12, 5,  '2026-09-15', '2026-11-02', 5900.00,  N'Completed'),
(13, 9,  '2026-09-24', '2026-11-10', 7400.00,  N'Completed'),
(14, 10, '2026-09-28', '2026-11-14', 5600.00,  N'Completed');
GO

INSERT INTO dbo.Payment (AssignmentID, Amount, PlatformFee, PaymentDate, PaymentMethod, PaymentStatus)
VALUES
(1,  4000.00,  400.00, '2026-11-10', N'Stripe',        N'Completed'),
(2,  5400.00,  540.00, '2026-11-12', N'Bank Transfer', N'Completed'),
(3,  2100.00,  210.00, '2026-11-18', N'Credit Card',   N'Pending'),
(4,  4600.00,  460.00, '2026-11-15', N'Bank Transfer', N'Completed'),
(5,  3400.00,  340.00, '2026-11-20', N'PayPal',        N'Pending'),
(6,  4800.00,  480.00, '2026-10-29', N'Bank Transfer', N'Completed'),
(7,  6200.00,  620.00, '2026-09-20', N'Stripe',        N'Completed'),
(7,  6000.00,  600.00, '2026-10-16', N'Stripe',        N'Completed'),
(8,  5900.00,  590.00, '2026-11-03', N'Bank Transfer', N'Completed'),
(9,  3700.00,  370.00, '2026-10-18', N'Credit Card',   N'Completed'),
(9,  3700.00,  370.00, '2026-11-11', N'Credit Card',   N'Completed'),
(10, 5600.00,  560.00, '2026-11-15', N'PayPal',        N'Completed');
GO

INSERT INTO dbo.Review (AssignmentID, ReviewerID, Rating, Comment, ReviewDate, ReviewerRole)
VALUES
(1,  12, 5, N'Strong milestone delivery on the low-latency fraud scoring benchmark.',                  '2026-11-12', N'Client'),
(2,  14, 5, N'Initial defect detection precision exceeded our factory QA target.',                     '2026-11-14', N'Client'),
(6,  13, 5, N'Forecast accuracy beat our internal baseline by 14% with clean SQL views.',              '2026-10-30', N'Client'),
(6,  5,  5, N'Clear requirements, fast dataset access, and prompt milestone sign-offs.',               '2026-10-30', N'Freelancer'),
(7,  11, 5, N'Rigorous validation methodology and clear calibration charts for our clinical board.',   '2026-10-17', N'Client'),
(7,  3,  4, N'Great clinical domain collaboration; minor delays waiting on anonymized DICOM batches.', '2026-10-18', N'Freelancer'),
(8,  14, 5, N'Query response times dropped from 18 seconds to under 300ms after normalization.',       '2026-11-04', N'Client'),
(8,  5,  5, N'Well-scoped engineering brief and responsive infrastructure team.',                      '2026-11-05', N'Freelancer'),
(9,  15, 4, N'Reliable ETA predictions and transparent feature drift documentation.',                  '2026-11-12', N'Client'),
(9,  9,  5, N'Excellent logistics dataset quality and clear weekly review cadence.',                   '2026-11-12', N'Freelancer'),
(10, 16, 5, N'Accurate 15-minute load forecasts integrated cleanly into our dispatch pipeline.',       '2026-11-16', N'Client'),
(10, 10, 5, N'Smooth handover and well-defined telemetry schema.',                                     '2026-11-16', N'Freelancer');
GO

INSERT INTO dbo.Freelancer_Skill (FreelancerID, SkillID, ProficiencyLevel)
VALUES
(1,  1,  N'Expert'),
(1,  2,  N'Expert'),
(1,  11, N'Advanced'),
(2,  9,  N'Expert'),
(2,  10, N'Expert'),
(2,  5,  N'Advanced'),
(3,  3,  N'Expert'),
(3,  7,  N'Expert'),
(3,  8,  N'Expert'),
(4,  5,  N'Expert'),
(4,  6,  N'Expert'),
(5,  11, N'Expert'),
(5,  12, N'Expert'),
(6,  3,  N'Expert'),
(7,  7,  N'Expert'),
(8,  9,  N'Expert'),
(9,  2,  N'Advanced'),
(10, 12, N'Expert');
GO

INSERT INTO dbo.Freelancer_Service (FreelancerID, ServiceID, ServiceRate)
VALUES
(1,  1,  95.00),
(1,  2,  105.00),
(2,  9,  135.00),
(2,  10, 125.00),
(3,  7,  110.00),
(3,  8,  120.00),
(4,  5,  105.00),
(4,  6,  100.00),
(5,  11, 75.00),
(5,  12, 80.00),
(6,  3,  115.00),
(7,  7,  100.00),
(8,  9,  125.00),
(8,  10, 120.00),
(9,  1,  90.00),
(10, 12, 85.00);
GO

INSERT INTO dbo.Project_Skill (ProjectID, SkillID, RequiredLevel)
VALUES
(1,  6,  N'Expert'),
(1,  5,  N'Advanced'),
(2,  9,  N'Expert'),
(2,  5,  N'Advanced'),
(3,  1,  N'Advanced'),
(3,  2,  N'Advanced'),
(4,  5,  N'Advanced'),
(5,  2,  N'Expert'),
(5,  1,  N'Advanced'),
(6,  8,  N'Expert'),
(6,  7,  N'Advanced'),
(7,  5,  N'Expert'),
(8,  9,  N'Expert'),
(9,  8,  N'Advanced'),
(10, 12, N'Advanced'),
(10, 11, N'Expert'),
(11, 3,  N'Expert'),
(12, 11, N'Expert'),
(13, 2,  N'Advanced'),
(14, 12, N'Expert');
GO

SELECT N'Users'              AS TableName, COUNT(*) AS [RowCount] FROM dbo.Users
UNION ALL SELECT N'Freelancer',         COUNT(*) FROM dbo.Freelancer
UNION ALL SELECT N'Client',             COUNT(*) FROM dbo.Client
UNION ALL SELECT N'Admin',              COUNT(*) FROM dbo.Admin
UNION ALL SELECT N'Manager',            COUNT(*) FROM dbo.Manager
UNION ALL SELECT N'AI_Skill',           COUNT(*) FROM dbo.AI_Skill
UNION ALL SELECT N'AI_Service',         COUNT(*) FROM dbo.AI_Service
UNION ALL SELECT N'Project',            COUNT(*) FROM dbo.Project
UNION ALL SELECT N'Proposal',           COUNT(*) FROM dbo.Proposal
UNION ALL SELECT N'Assignment',         COUNT(*) FROM dbo.Assignment
UNION ALL SELECT N'Payment',            COUNT(*) FROM dbo.Payment
UNION ALL SELECT N'Review',             COUNT(*) FROM dbo.Review
UNION ALL SELECT N'Freelancer_Skill',   COUNT(*) FROM dbo.Freelancer_Skill
UNION ALL SELECT N'Freelancer_Service', COUNT(*) FROM dbo.Freelancer_Service
UNION ALL SELECT N'Project_Skill',      COUNT(*) FROM dbo.Project_Skill;
GO