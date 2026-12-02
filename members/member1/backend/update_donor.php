
<?php
header("Content-Type: application/json");
require_once __DIR__ . "/db.php";

if ($_SERVER["REQUEST_METHOD"] !== "POST") {
    http_response_code(405);
    echo json_encode(["success" => false, "message" => "Invalid request method"]);
    exit;
}

$id = filter_var($_POST["id"] ?? null, FILTER_VALIDATE_INT);
$name = trim($_POST["donor_name"] ?? "");
$type = $_POST["donor_type"] ?? "";
$email = trim($_POST["email"] ?? "");
$phone = trim($_POST["phone"] ?? "");
$address = trim($_POST["address"] ?? "");

if (!$id || $name === "" || $phone === "") {
    http_response_code(400);
    echo json_encode(["success" => false, "message" => "Valid donor ID, name and phone are required"]);
    exit;
}

if (!in_array($type, ["Individual", "Organization"], true)) {
    http_response_code(400);
    echo json_encode(["success" => false, "message" => "Invalid donor type"]);
    exit;
}

$sql = "UPDATE donors
        SET donor_name = ?, donor_type = ?, email = ?, phone = ?, address = ?
        WHERE id = ?";

$stmt = mysqli_prepare($conn, $sql);
mysqli_stmt_bind_param($stmt, "sssssi", $name, $type, $email, $phone, $address, $id);

if (mysqli_stmt_execute($stmt) && mysqli_stmt_affected_rows($stmt) >= 0) {
    echo json_encode(["success" => true, "message" => "Donor details updated successfully"]);
} else {
    http_response_code(500);
    echo json_encode(["success" => false, "message" => "Could not update donor"]);
}

mysqli_stmt_close($stmt);
?>
