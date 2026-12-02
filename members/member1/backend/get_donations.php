
<?php
header("Content-Type: application/json");

require_once __DIR__ . "/db.php";

$sql = "SELECT
            d.id,
            d.receipt_no,
            d.donor_id,
            donors.donor_name,
            d.donation_type,
            d.amount,
            d.payment_method,
            d.category,
            d.item_name,
            d.quantity,
            d.unit,
            d.donation_date,
            d.notes,
            d.created_at
        FROM donations d
        INNER JOIN donors ON d.donor_id = donors.id
        ORDER BY d.donation_date DESC, d.id DESC";

$result = mysqli_query($conn, $sql);

if (!$result) {
    http_response_code(500);
    echo json_encode([
        "success" => false,
        "message" => "Could not retrieve donation records"
    ]);
    exit;
}

$donations = [];

while ($row = mysqli_fetch_assoc($result)) {
    $donations[] = $row;
}

echo json_encode([
    "success" => true,
    "donations" => $donations
]);

mysqli_free_result($result);
?>
