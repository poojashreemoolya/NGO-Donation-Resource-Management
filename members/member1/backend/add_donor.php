
<?php
header("Content-Type: application/json");

require_once __DIR__ . "/db.php";

if ($_SERVER["REQUEST_METHOD"] !== "POST") {
    http_response_code(405);
    echo json_encode(["success" => false, "message" => "Invalid request method"]);
    exit;
}

$name = trim($_POST["donor_name"] ?? "");
$type = $_POST["donor_type"] ?? "Individual";
$email = trim($_POST["email"] ?? "");
$phone = trim($_POST["phone"] ?? "");
$address = trim($_POST["address"] ?? "");

if ($name === "" || $phone === "") {
    http_response_code(400);
    echo json_encode(["success" => false, "message" => "Name and phone are required"]);
    exit;
}

if (!in_array($type, ["Individual", "Organization"], true)) {
    http_response_code(400);
    echo json_encode(["success" => false, "message" => "Invalid donor type"]);
    exit;
}

$sql = "INSERT INTO donors (donor_name, donor_type, email, phone, address)
        VALUES (?, ?, ?, ?, ?)";

$stmt = mysqli_prepare($conn, $sql);

if (!$stmt) {
    http_response_code(500);
    echo json_encode(["success" => false, "message" => "Could not prepare query"]);
    exit;
}

mysqli_stmt_bind_param($stmt, "sssss", $name, $type, $email, $phone, $address);

if (mysqli_stmt_execute($stmt)) {
    echo json_encode([
        "success" => true,
        "message" => "Donor registered successfully",
        "donor_id" => mysqli_insert_id($conn)
    ]);
} else {
    http_response_code(500);
    echo json_encode(["success" => false, "message" => "Could not register donor"]);
}

mysqli_stmt_close($stmt);
?>
