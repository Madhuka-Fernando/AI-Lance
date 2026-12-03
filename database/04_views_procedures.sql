USE AIFreelanceDB;
GO

CREATE OR ALTER VIEW dbo.vw_FreelancerProjectSummary
AS
SELECT
    f.UserID AS FreelancerID,
    u.FullName,
    u.Email,
    f.HourlyRate,
    f.AvailabilityStatus,
    COUNT(a.AssignmentID) AS TotalAssignments,
    SUM(CASE WHEN a.AssignmentStatus = N'Completed' THEN 1 ELSE 0 END) AS CompletedAssignments,
    ISNULL(SUM(pay.CompletedPaid), CAST(0.00 AS DECIMAL(12,2))) AS TotalEarned,
    dbo.fn_GetFreelancerAvgRating(f.UserID) AS AvgRating
FROM dbo.Freelancer AS f
INNER JOIN dbo.Users AS u
    ON f.UserID = u.UserID
LEFT JOIN dbo.Assignment AS a
    ON f.UserID = a.FreelancerID
-- Pre-aggregate payments per assignment to avoid fan-out on counts
LEFT JOIN (
    SELECT
        AssignmentID,
        SUM(Amount) AS CompletedPaid
    FROM dbo.Payment
    WHERE PaymentStatus = N'Completed'
    GROUP BY AssignmentID
) AS pay
    ON a.AssignmentID = pay.AssignmentID
GROUP BY
    f.UserID,
    u.FullName,
    u.Email,
    f.HourlyRate,
    f.AvailabilityStatus;
GO

CREATE OR ALTER VIEW dbo.vw_ProjectPaymentSummary
AS
SELECT
    p.ProjectID,
    p.Title AS ProjectTitle,
    c.OrganizationName,
    u.FullName AS FreelancerName,
    p.ProjectStatus,
    a.AssignmentStatus,
    ISNULL(a.AgreedAmount, CAST(0.00 AS DECIMAL(12,2))) AS AgreedAmount,
    ISNULL(pay.TotalPaid, CAST(0.00 AS DECIMAL(12,2))) AS TotalPaid,
    ISNULL(pay.TotalPlatformFee, CAST(0.00 AS DECIMAL(12,2))) AS TotalPlatformFee,
    CASE
        WHEN a.AssignmentID IS NULL THEN CAST(0.00 AS DECIMAL(12,2))
        WHEN a.AgreedAmount - ISNULL(pay.TotalPaid, 0.00) < 0 THEN CAST(0.00 AS DECIMAL(12,2))
        ELSE CAST(a.AgreedAmount - ISNULL(pay.TotalPaid, 0.00) AS DECIMAL(12,2))
    END AS RemainingBalance
FROM dbo.Project AS p
INNER JOIN dbo.Client AS c
    ON p.ClientID = c.UserID
LEFT JOIN dbo.Assignment AS a
    ON p.ProjectID = a.ProjectID
LEFT JOIN dbo.Users AS u
    ON a.FreelancerID = u.UserID
LEFT JOIN (
    SELECT
        AssignmentID,
        SUM(Amount) AS TotalPaid,
        SUM(PlatformFee) AS TotalPlatformFee
    FROM dbo.Payment
    WHERE PaymentStatus = N'Completed'
    GROUP BY AssignmentID
) AS pay
    ON a.AssignmentID = pay.AssignmentID;
GO

CREATE OR ALTER PROCEDURE dbo.sp_CreateProject
    @ClientID      INT,
    @Title         NVARCHAR(180),
    @Description   NVARCHAR(MAX),
    @Budget        DECIMAL(12,2),
    @Deadline      DATE,
    @SkillID       INT,
    @RequiredLevel NVARCHAR(20)
AS
BEGIN
    SET NOCOUNT ON;

    BEGIN TRY
        BEGIN TRAN;

        INSERT INTO dbo.Project (ClientID, Title, Description, Budget, Deadline)
        VALUES (@ClientID, @Title, @Description, @Budget, @Deadline);

        DECLARE @NewProjectID INT = CAST(SCOPE_IDENTITY() AS INT);

        INSERT INTO dbo.Project_Skill (ProjectID, SkillID, RequiredLevel)
        VALUES (@NewProjectID, @SkillID, @RequiredLevel);

        COMMIT TRAN;

        SELECT @NewProjectID AS ProjectID;
    END TRY
    BEGIN CATCH
        IF @@TRANCOUNT > 0
            ROLLBACK TRAN;
        THROW;
    END CATCH;
END;
GO

CREATE OR ALTER PROCEDURE dbo.sp_FindFreelancersBySkill
    @SkillName      NVARCHAR(100) = NULL,
    @DomainCategory NVARCHAR(100) = NULL
AS
BEGIN
    SET NOCOUNT ON;

    SELECT
        f.UserID AS FreelancerID,
        u.FullName,
        u.Email,
        s.SkillName,
        s.DomainCategory,
        fs.ProficiencyLevel,
        f.HourlyRate,
        f.ExperienceYears,
        dbo.fn_GetFreelancerAvgRating(f.UserID) AS AvgRating
    FROM dbo.Freelancer AS f
    INNER JOIN dbo.Users AS u
        ON f.UserID = u.UserID
    INNER JOIN dbo.Freelancer_Skill AS fs
        ON f.UserID = fs.FreelancerID
    INNER JOIN dbo.AI_Skill AS s
        ON fs.SkillID = s.SkillID
    WHERE u.AccountStatus = N'Active'
      AND f.AvailabilityStatus = N'Available'
      AND (@SkillName IS NULL OR s.SkillName LIKE N'%' + @SkillName + N'%')
      AND (@DomainCategory IS NULL OR s.DomainCategory = @DomainCategory)
    ORDER BY AvgRating DESC, f.HourlyRate ASC;
END;
GO

CREATE OR ALTER PROCEDURE dbo.sp_GetRevenueReport
    @StartDate DATE = NULL,
    @EndDate   DATE = NULL
AS
BEGIN
    SET NOCOUNT ON;

    -- Assign one primary domain per project so multi-skill projects do not double-count revenue
    ;WITH ProjectPrimaryDomain AS (
        SELECT
            ps.ProjectID,
            s.DomainCategory,
            ROW_NUMBER() OVER (PARTITION BY ps.ProjectID ORDER BY ps.SkillID ASC) AS rn
        FROM dbo.Project_Skill AS ps
        INNER JOIN dbo.AI_Skill AS s
            ON ps.SkillID = s.SkillID
    )
    SELECT
        ppd.DomainCategory,
        COUNT(DISTINCT p.ProjectID) AS ProjectCount,
        ISNULL(SUM(pay.Amount), CAST(0.00 AS DECIMAL(12,2))) AS GrossRevenue,
        ISNULL(SUM(pay.PlatformFee), CAST(0.00 AS DECIMAL(12,2))) AS PlatformFeeRevenue
    FROM ProjectPrimaryDomain AS ppd
    INNER JOIN dbo.Project AS p
        ON ppd.ProjectID = p.ProjectID
    LEFT JOIN dbo.Assignment AS a
        ON p.ProjectID = a.ProjectID
    LEFT JOIN dbo.Payment AS pay
        ON a.AssignmentID = pay.AssignmentID
       AND pay.PaymentStatus = N'Completed'
       AND (@StartDate IS NULL OR CAST(pay.PaymentDate AS DATE) >= @StartDate)
       AND (@EndDate IS NULL OR CAST(pay.PaymentDate AS DATE) <= @EndDate)
    WHERE ppd.rn = 1
    GROUP BY ppd.DomainCategory
    ORDER BY GrossRevenue DESC, ppd.DomainCategory ASC;
END;
GO

-- Verification queries
SELECT * FROM dbo.vw_FreelancerProjectSummary ORDER BY FreelancerID;
SELECT * FROM dbo.vw_ProjectPaymentSummary ORDER BY ProjectID;

EXEC dbo.sp_FindFreelancersBySkill @DomainCategory = N'Machine Learning';
EXEC dbo.sp_GetRevenueReport;
GO

-- Verify transactional sp_CreateProject inside a rolled-back transaction
BEGIN TRAN;

EXEC dbo.sp_CreateProject
    @ClientID      = 11,
    @Title         = N'Clinical Discharge Summary Generator',
    @Description   = N'Generate structured patient discharge summaries with source citations.',
    @Budget        = 6800.00,
    @Deadline      = '2027-02-15',
    @SkillID       = 9,
    @RequiredLevel = N'Expert';

SELECT TOP (1) ProjectID, ClientID, Title, Budget, Deadline, ProjectStatus
FROM dbo.Project
ORDER BY ProjectID DESC;

SELECT ps.ProjectID, ps.SkillID, s.SkillName, ps.RequiredLevel
FROM dbo.Project_Skill AS ps
INNER JOIN dbo.AI_Skill AS s
    ON ps.SkillID = s.SkillID
WHERE ps.ProjectID = (SELECT MAX(ProjectID) FROM dbo.Project);

ROLLBACK TRAN;
GO