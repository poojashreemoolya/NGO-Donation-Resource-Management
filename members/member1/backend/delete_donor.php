
<?php
header("Content-Type: application/json");
require_once __DIR__ . "/db.php";

if ($_SERVER["REQUEST_METHOD"] !== "POST") {
    http_response_code(405);
    echo json_encode(["success" => false, "message" => "Invalid request method"]);
    exit;
}

$id = filter_var($_POST["id"] ?? null, FILTER_VALIDATE_INT);

if (!$id) {
    http_response_code(400);
    echo json_encode(["success" => false, "message" => "Invalid donor ID"]);
    exit;
}

// Do not delete a donor who has donation records.
$check = mysqli_prepare($conn, "SELECT COUNT(*) FROM donations WHERE donor_id = ?");
mysqli_stmt_bind_param($check, "i", $id);
mysqli_stmt_execute($check);
mysqli_stmt_bind_result($check, $donationCount);
mysqli_stmt_fetch($check);
mysqli_stmt_close($check);

if ($donationCount > 0) {
    http_response_code(409);
    echo json_encode([
        "success" => false,
        "message" => "This donor has donation records and cannot be deleted. Keep the record for donation history."
    ]);
    exit;
}

$stmt = mysqli_prepare($conn, "DELETE FROM donors WHERE id = ?");
mysqli_stmt_bind_param($stmt, "i", $id);

if (mysqli_stmt_execute($stmt) && mysqli_stmt_affected_rows($stmt) === 1) {
    echo json_encode(["success" => true, "message" => "Donor deleted successfully"]);
} else {
    http_response_code(404);
    echo json_encode(["success" => false, "message" => "Donor not found or could not be deleted"]);
}

mysqli_stmt_close($stmt);
?>
