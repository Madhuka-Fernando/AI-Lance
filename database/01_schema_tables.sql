IF DB_ID(N'AIFreelanceDB') IS NULL
BEGIN
    CREATE DATABASE AIFreelanceDB;
END;
GO

USE AIFreelanceDB;
GO

CREATE TABLE dbo.Users (
    UserID        INT IDENTITY(1,1) NOT NULL,
    FullName      NVARCHAR(120)     NOT NULL,
    Email         NVARCHAR(150)     NOT NULL,
    PasswordHash  NVARCHAR(255)     NOT NULL,
    Phone         NVARCHAR(30)      NULL,
    AccountStatus NVARCHAR(20)      NOT NULL CONSTRAINT DF_Users_AccountStatus DEFAULT N'Active',
    CreatedAt     DATETIME2(0)      NOT NULL CONSTRAINT DF_Users_CreatedAt DEFAULT GETDATE(),
    CONSTRAINT PK_Users PRIMARY KEY (UserID),
    CONSTRAINT UQ_Users_Email UNIQUE (Email),
    CONSTRAINT CK_Users_AccountStatus CHECK (AccountStatus IN (N'Active', N'Suspended'))
);
GO

CREATE TABLE dbo.Freelancer (
    UserID             INT            NOT NULL,
    Bio                NVARCHAR(1000) NULL,
    HourlyRate         DECIMAL(10,2)  NOT NULL CONSTRAINT DF_Freelancer_HourlyRate DEFAULT 0,
    ExperienceYears    INT            NOT NULL CONSTRAINT DF_Freelancer_ExperienceYears DEFAULT 0,
    PortfolioURL       NVARCHAR(255)  NULL,
    AvailabilityStatus NVARCHAR(20)   NOT NULL CONSTRAINT DF_Freelancer_AvailabilityStatus DEFAULT N'Available',
    CONSTRAINT PK_Freelancer PRIMARY KEY (UserID),
    CONSTRAINT FK_Freelancer_Users FOREIGN KEY (UserID) REFERENCES dbo.Users(UserID) ON DELETE CASCADE,
    CONSTRAINT CK_Freelancer_HourlyRate CHECK (HourlyRate >= 0),
    CONSTRAINT CK_Freelancer_ExperienceYears CHECK (ExperienceYears >= 0),
    CONSTRAINT CK_Freelancer_AvailabilityStatus CHECK (AvailabilityStatus IN (N'Available', N'Busy', N'Unavailable'))
);
GO

CREATE TABLE dbo.Client (
    UserID           INT           NOT NULL,
    OrganizationName NVARCHAR(150) NOT NULL,
    Industry         NVARCHAR(100) NULL,
    CompanySize      NVARCHAR(50)  NULL,
    Website          NVARCHAR(255) NULL,
    CONSTRAINT PK_Client PRIMARY KEY (UserID),
    CONSTRAINT FK_Client_Users FOREIGN KEY (UserID) REFERENCES dbo.Users(UserID) ON DELETE CASCADE
);
GO

CREATE TABLE dbo.Admin (
    UserID     INT           NOT NULL,
    AdminLevel NVARCHAR(50)  NOT NULL,
    Department NVARCHAR(100) NOT NULL,
    CONSTRAINT PK_Admin PRIMARY KEY (UserID),
    CONSTRAINT FK_Admin_Users FOREIGN KEY (UserID) REFERENCES dbo.Users(UserID) ON DELETE CASCADE
);
GO

CREATE TABLE dbo.Manager (
    UserID          INT           NOT NULL,
    ManagementTitle NVARCHAR(100) NOT NULL,
    ReportingRegion NVARCHAR(100) NOT NULL,
    CONSTRAINT PK_Manager PRIMARY KEY (UserID),
    CONSTRAINT FK_Manager_Users FOREIGN KEY (UserID) REFERENCES dbo.Users(UserID) ON DELETE CASCADE
);
GO

CREATE TABLE dbo.AI_Skill (
    SkillID        INT IDENTITY(1,1) NOT NULL,
    SkillName      NVARCHAR(100)     NOT NULL,
    DomainCategory NVARCHAR(60)      NOT NULL,
    Description    NVARCHAR(500)     NULL,
    CONSTRAINT PK_AI_Skill PRIMARY KEY (SkillID),
    CONSTRAINT UQ_AI_Skill_SkillName UNIQUE (SkillName)
);
GO

CREATE TABLE dbo.AI_Service (
    ServiceID       INT IDENTITY(1,1) NOT NULL,
    ServiceName     NVARCHAR(120)     NOT NULL,
    ServiceCategory NVARCHAR(60)      NOT NULL,
    Description     NVARCHAR(500)     NULL,
    CONSTRAINT PK_AI_Service PRIMARY KEY (ServiceID),
    CONSTRAINT UQ_AI_Service_ServiceName UNIQUE (ServiceName)
);
GO

CREATE TABLE dbo.Project (
    ProjectID     INT IDENTITY(1,1) NOT NULL,
    ClientID      INT               NOT NULL,
    Title         NVARCHAR(180)     NOT NULL,
    Description   NVARCHAR(MAX)     NOT NULL,
    Budget        DECIMAL(12,2)     NOT NULL,
    Deadline      DATE              NOT NULL,
    ProjectStatus NVARCHAR(20)      NOT NULL CONSTRAINT DF_Project_ProjectStatus DEFAULT N'Open',
    PostedDate    DATETIME2(0)      NOT NULL CONSTRAINT DF_Project_PostedDate DEFAULT GETDATE(),
    CONSTRAINT PK_Project PRIMARY KEY (ProjectID),
    CONSTRAINT FK_Project_Client FOREIGN KEY (ClientID) REFERENCES dbo.Client(UserID) ON DELETE NO ACTION,
    CONSTRAINT CK_Project_Budget CHECK (Budget > 0),
    CONSTRAINT CK_Project_Status CHECK (ProjectStatus IN (N'Open', N'In Progress', N'Completed', N'Cancelled'))
);
GO

CREATE TABLE dbo.Proposal (
    ProposalID     INT IDENTITY(1,1) NOT NULL,
    ProjectID      INT               NOT NULL,
    FreelancerID   INT               NOT NULL,
    BidAmount      DECIMAL(12,2)     NOT NULL,
    EstimatedDays  INT               NOT NULL,
    CoverLetter    NVARCHAR(MAX)     NOT NULL,
    SubmittedDate  DATETIME2(0)      NOT NULL CONSTRAINT DF_Proposal_SubmittedDate DEFAULT GETDATE(),
    ProposalStatus NVARCHAR(20)      NOT NULL CONSTRAINT DF_Proposal_ProposalStatus DEFAULT N'Pending',
    CONSTRAINT PK_Proposal PRIMARY KEY (ProposalID),
    CONSTRAINT FK_Proposal_Project FOREIGN KEY (ProjectID) REFERENCES dbo.Project(ProjectID) ON DELETE CASCADE,
    -- NO ACTION avoids multiple cascade paths (SQL Server error 1785)
    CONSTRAINT FK_Proposal_Freelancer FOREIGN KEY (FreelancerID) REFERENCES dbo.Freelancer(UserID) ON DELETE NO ACTION,
    CONSTRAINT UQ_Proposal_Project_Freelancer UNIQUE (ProjectID, FreelancerID),
    CONSTRAINT CK_Proposal_BidAmount CHECK (BidAmount > 0),
    CONSTRAINT CK_Proposal_EstimatedDays CHECK (EstimatedDays > 0),
    CONSTRAINT CK_Proposal_Status CHECK (ProposalStatus IN (N'Pending', N'Accepted', N'Rejected', N'Withdrawn'))
);
GO

CREATE TABLE dbo.Assignment (
    AssignmentID     INT IDENTITY(1,1) NOT NULL,
    ProjectID        INT               NOT NULL,
    FreelancerID     INT               NOT NULL,
    StartDate        DATE              NOT NULL CONSTRAINT DF_Assignment_StartDate DEFAULT CAST(GETDATE() AS DATE),
    EndDate          DATE              NULL,
    AgreedAmount     DECIMAL(12,2)     NOT NULL,
    AssignmentStatus NVARCHAR(20)      NOT NULL CONSTRAINT DF_Assignment_Status DEFAULT N'Active',
    CONSTRAINT PK_Assignment PRIMARY KEY (AssignmentID),
    CONSTRAINT UQ_Assignment_ProjectID UNIQUE (ProjectID),
    CONSTRAINT FK_Assignment_Project FOREIGN KEY (ProjectID) REFERENCES dbo.Project(ProjectID) ON DELETE NO ACTION,
    CONSTRAINT FK_Assignment_Freelancer FOREIGN KEY (FreelancerID) REFERENCES dbo.Freelancer(UserID) ON DELETE NO ACTION,
    CONSTRAINT CK_Assignment_AgreedAmount CHECK (AgreedAmount > 0),
    CONSTRAINT CK_Assignment_Status CHECK (AssignmentStatus IN (N'Active', N'Completed', N'Terminated'))
);
GO

CREATE TABLE dbo.Payment (
    PaymentID     INT IDENTITY(1,1) NOT NULL,
    AssignmentID  INT               NOT NULL,
    Amount        DECIMAL(12,2)     NOT NULL,
    PlatformFee   DECIMAL(12,2)     NOT NULL CONSTRAINT DF_Payment_PlatformFee DEFAULT 0,
    PaymentDate   DATETIME2(0)      NOT NULL CONSTRAINT DF_Payment_PaymentDate DEFAULT GETDATE(),
    PaymentMethod NVARCHAR(40)      NOT NULL,
    PaymentStatus NVARCHAR(20)      NOT NULL CONSTRAINT DF_Payment_PaymentStatus DEFAULT N'Pending',
    CONSTRAINT PK_Payment PRIMARY KEY (PaymentID),
    CONSTRAINT FK_Payment_Assignment FOREIGN KEY (AssignmentID) REFERENCES dbo.Assignment(AssignmentID) ON DELETE NO ACTION,
    CONSTRAINT CK_Payment_Amount CHECK (Amount > 0),
    CONSTRAINT CK_Payment_PlatformFee CHECK (PlatformFee >= 0),
    CONSTRAINT CK_Payment_Status CHECK (PaymentStatus IN (N'Pending', N'Completed', N'Failed', N'Refunded'))
);
GO

CREATE TABLE dbo.Review (
    ReviewID     INT IDENTITY(1,1) NOT NULL,
    AssignmentID INT               NOT NULL,
    ReviewerID   INT               NOT NULL,
    Rating       INT               NOT NULL,
    Comment      NVARCHAR(1000)    NULL,
    ReviewDate   DATETIME2(0)      NOT NULL CONSTRAINT DF_Review_ReviewDate DEFAULT GETDATE(),
    ReviewerRole NVARCHAR(20)      NOT NULL,
    CONSTRAINT PK_Review PRIMARY KEY (ReviewID),
    CONSTRAINT FK_Review_Assignment FOREIGN KEY (AssignmentID) REFERENCES dbo.Assignment(AssignmentID) ON DELETE CASCADE,
    CONSTRAINT FK_Review_Users FOREIGN KEY (ReviewerID) REFERENCES dbo.Users(UserID) ON DELETE NO ACTION,
    CONSTRAINT UQ_Review_Assignment_Reviewer UNIQUE (AssignmentID, ReviewerID),
    CONSTRAINT CK_Review_Rating CHECK (Rating BETWEEN 1 AND 5),
    CONSTRAINT CK_Review_ReviewerRole CHECK (ReviewerRole IN (N'Client', N'Freelancer'))
);
GO

CREATE TABLE dbo.Freelancer_Skill (
    FreelancerID     INT          NOT NULL,
    SkillID          INT          NOT NULL,
    ProficiencyLevel NVARCHAR(20) NOT NULL,
    CONSTRAINT PK_Freelancer_Skill PRIMARY KEY (FreelancerID, SkillID),
    CONSTRAINT FK_FreelancerSkill_Freelancer FOREIGN KEY (FreelancerID) REFERENCES dbo.Freelancer(UserID) ON DELETE CASCADE,
    CONSTRAINT FK_FreelancerSkill_Skill FOREIGN KEY (SkillID) REFERENCES dbo.AI_Skill(SkillID) ON DELETE CASCADE,
    CONSTRAINT CK_FreelancerSkill_Level CHECK (ProficiencyLevel IN (N'Beginner', N'Intermediate', N'Advanced', N'Expert'))
);
GO

CREATE TABLE dbo.Freelancer_Service (
    FreelancerID INT           NOT NULL,
    ServiceID    INT           NOT NULL,
    ServiceRate  DECIMAL(10,2) NOT NULL,
    CONSTRAINT PK_Freelancer_Service PRIMARY KEY (FreelancerID, ServiceID),
    CONSTRAINT FK_FreelancerService_Freelancer FOREIGN KEY (FreelancerID) REFERENCES dbo.Freelancer(UserID) ON DELETE CASCADE,
    CONSTRAINT FK_FreelancerService_Service FOREIGN KEY (ServiceID) REFERENCES dbo.AI_Service(ServiceID) ON DELETE CASCADE,
    CONSTRAINT CK_FreelancerService_Rate CHECK (ServiceRate >= 0)
);
GO

CREATE TABLE dbo.Project_Skill (
    ProjectID     INT          NOT NULL,
    SkillID       INT          NOT NULL,
    RequiredLevel NVARCHAR(20) NOT NULL,
    CONSTRAINT PK_Project_Skill PRIMARY KEY (ProjectID, SkillID),
    CONSTRAINT FK_ProjectSkill_Project FOREIGN KEY (ProjectID) REFERENCES dbo.Project(ProjectID) ON DELETE CASCADE,
    CONSTRAINT FK_ProjectSkill_Skill FOREIGN KEY (SkillID) REFERENCES dbo.AI_Skill(SkillID) ON DELETE CASCADE,
    CONSTRAINT CK_ProjectSkill_Level CHECK (RequiredLevel IN (N'Beginner', N'Intermediate', N'Advanced', N'Expert'))
);
GO
