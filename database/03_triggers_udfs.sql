USE AIFreelanceDB;
GO

CREATE OR ALTER FUNCTION dbo.fn_CalculatePlatformFee (@Amount DECIMAL(10,2))
RETURNS DECIMAL(10,2)
AS
BEGIN
    RETURN CAST(ROUND(ISNULL(@Amount, 0) * 0.10, 2) AS DECIMAL(10,2));
END;
GO

CREATE OR ALTER FUNCTION dbo.fn_GetFreelancerAvgRating (@FreelancerID INT)
RETURNS DECIMAL(3,2)
AS
BEGIN
    DECLARE @AvgRating DECIMAL(5,2);

    SELECT @AvgRating = AVG(CAST(r.Rating AS DECIMAL(5,2)))
    FROM dbo.Review AS r
    INNER JOIN dbo.Assignment AS a
        ON r.AssignmentID = a.AssignmentID
    WHERE a.FreelancerID = @FreelancerID
      AND r.ReviewerRole = N'Client';

    RETURN CAST(ISNULL(@AvgRating, 0.00) AS DECIMAL(3,2));
END;
GO

CREATE OR ALTER TRIGGER dbo.trg_AfterAssignmentInsert
ON dbo.Assignment
AFTER INSERT
AS
BEGIN
    SET NOCOUNT ON;

    UPDATE p
    SET p.ProjectStatus = N'In Progress'
    FROM dbo.Project AS p
    INNER JOIN inserted AS i
        ON p.ProjectID = i.ProjectID;

    UPDATE pr
    SET pr.ProposalStatus = CASE
        WHEN pr.FreelancerID = i.FreelancerID THEN N'Accepted'
        ELSE N'Rejected'
    END
    FROM dbo.Proposal AS pr
    INNER JOIN inserted AS i
        ON pr.ProjectID = i.ProjectID;
END;
GO

CREATE OR ALTER TRIGGER dbo.trg_AfterPaymentInsert
ON dbo.Payment
AFTER INSERT
AS
BEGIN
    SET NOCOUNT ON;

    UPDATE p
    SET p.PlatformFee = dbo.fn_CalculatePlatformFee(p.Amount)
    FROM dbo.Payment AS p
    INNER JOIN inserted AS i
        ON p.PaymentID = i.PaymentID
    WHERE i.PlatformFee = 0;

    ;WITH FullyPaidAssignments AS (
        SELECT a.AssignmentID, a.ProjectID
        FROM dbo.Assignment AS a
        INNER JOIN (
            SELECT AssignmentID, SUM(Amount) AS TotalPaid
            FROM dbo.Payment
            WHERE PaymentStatus = N'Completed'
              AND AssignmentID IN (SELECT DISTINCT AssignmentID FROM inserted)
            GROUP BY AssignmentID
        ) AS totals
            ON a.AssignmentID = totals.AssignmentID
        WHERE totals.TotalPaid >= a.AgreedAmount
    )
    UPDATE a
    SET a.AssignmentStatus = N'Completed',
        a.EndDate = ISNULL(a.EndDate, CAST(GETDATE() AS DATE))
    FROM dbo.Assignment AS a
    INNER JOIN FullyPaidAssignments AS fpa
        ON a.AssignmentID = fpa.AssignmentID;

    UPDATE p
    SET p.ProjectStatus = N'Completed'
    FROM dbo.Project AS p
    INNER JOIN dbo.Assignment AS a
        ON p.ProjectID = a.ProjectID
    WHERE a.AssignmentID IN (SELECT DISTINCT AssignmentID FROM inserted)
      AND a.AssignmentStatus = N'Completed';
END;
GO

-- Verify UDFs
SELECT
    dbo.fn_CalculatePlatformFee(6200.00) AS SamplePlatformFee;

SELECT
    f.UserID AS FreelancerID,
    u.FullName,
    dbo.fn_GetFreelancerAvgRating(f.UserID) AS AvgClientRating
FROM dbo.Freelancer AS f
INNER JOIN dbo.Users AS u
    ON f.UserID = u.UserID
ORDER BY f.UserID;
GO

-- Verify triggers inside a rolled-back transaction
BEGIN TRAN;

SELECT ProjectID, Title, ProjectStatus
FROM dbo.Project
WHERE ProjectID = 1;

SELECT ProposalID, ProjectID, FreelancerID, ProposalStatus
FROM dbo.Proposal
WHERE ProjectID = 1;

INSERT INTO dbo.Assignment (ProjectID, FreelancerID, AgreedAmount)
VALUES (1, 4, 6200.00);

SELECT ProjectID, Title, ProjectStatus
FROM dbo.Project
WHERE ProjectID = 1;

SELECT ProposalID, ProjectID, FreelancerID, ProposalStatus
FROM dbo.Proposal
WHERE ProjectID = 1;

SELECT a.AssignmentID, a.ProjectID, a.AgreedAmount, a.AssignmentStatus, a.EndDate, p.ProjectStatus
FROM dbo.Assignment AS a
INNER JOIN dbo.Project AS p
    ON a.ProjectID = p.ProjectID
WHERE a.AssignmentID = 1;

INSERT INTO dbo.Payment (AssignmentID, Amount, PlatformFee, PaymentMethod, PaymentStatus)
VALUES (1, 4000.00, 0, N'Stripe', N'Completed');

SELECT PaymentID, AssignmentID, Amount, PlatformFee, PaymentMethod, PaymentStatus
FROM dbo.Payment
WHERE AssignmentID = 1;

SELECT a.AssignmentID, a.ProjectID, a.AgreedAmount, a.AssignmentStatus, a.EndDate, p.ProjectStatus
FROM dbo.Assignment AS a
INNER JOIN dbo.Project AS p
    ON a.ProjectID = p.ProjectID
WHERE a.AssignmentID = 1;

ROLLBACK TRAN;
GO