
<?php
header("Content-Type: application/json");

require_once __DIR__ . "/db.php";

$sql = "SELECT id, donor_name, donor_type, email, phone, address, created_at
        FROM donors
        ORDER BY id DESC";

$result = mysqli_query($conn, $sql);

if (!$result) {
    http_response_code(500);
    echo json_encode(["success" => false, "message" => "Could not retrieve donors"]);
    exit;
}

$donors = [];

while ($row = mysqli_fetch_assoc($result)) {
    $donors[] = $row;
}

echo json_encode([
    "success" => true,
    "donors" => $donors
]);

mysqli_free_result($result);
?>
