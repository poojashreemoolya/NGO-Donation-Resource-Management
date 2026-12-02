
<?php
header("Content-Type: application/json");

require_once __DIR__ . "/db.php";

if ($_SERVER["REQUEST_METHOD"] !== "POST") {
    http_response_code(405);
    echo json_encode(["success" => false, "message" => "Invalid request method"]);
    exit;
}

$donorId = filter_var($_POST["donor_id"] ?? null, FILTER_VALIDATE_INT);
$type = $_POST["donation_type"] ?? "";
$date = $_POST["donation_date"] ?? "";
$notes = trim($_POST["notes"] ?? "");

$amount = null;
$paymentMethod = null;
$category = null;
$itemName = null;
$quantity = null;
$unit = null;

// Validate donor and date.
$dateObject = DateTime::createFromFormat("!Y-m-d", $date);

if (!$donorId || !$dateObject || $dateObject->format("Y-m-d") !== $date) {
    http_response_code(400);
    echo json_encode(["success" => false, "message" => "Please select a valid donor and donation date"]);
    exit;
}

// Validate monetary donation.
if ($type === "Monetary") {
    $amount = filter_var($_POST["amount"] ?? null, FILTER_VALIDATE_FLOAT);
    $paymentMethod = $_POST["payment_method"] ?? "";

    $allowedMethods = ["Cash", "UPI", "Bank Transfer", "Cheque", "Other"];

    if ($amount === false || $amount <= 0 ||
        !in_array($paymentMethod, $allowedMethods, true)) {
        http_response_code(400);
        echo json_encode(["success" => false, "message" => "Enter a valid amount and payment method"]);
        exit;
    }
}
// Validate physical donation.
elseif ($type === "Physical") {
    $category = $_POST["category"] ?? "";
    $itemName = trim($_POST["item_name"] ?? "");
    $quantity = filter_var($_POST["quantity"] ?? null, FILTER_VALIDATE_FLOAT);
    $unit = trim($_POST["unit"] ?? "");

    $allowedCategories = ["Food", "Clothing", "Medicine", "Education", "Other"];

    if (!in_array($category, $allowedCategories, true) ||
        $itemName === "" ||
        $quantity === false || $quantity <= 0 ||
        $unit === "") {
        http_response_code(400);
        echo json_encode(["success" => false, "message" => "Enter valid physical donation details"]);
        exit;
    }
}
else {
    http_response_code(400);
    echo json_encode(["success" => false, "message" => "Invalid donation type"]);
    exit;
}

// Generate a unique receipt number.
$receiptNo = "SMV-" . date("Ymd") . "-" . strtoupper(bin2hex(random_bytes(4)));

$sql = "INSERT INTO donations
        (receipt_no, donor_id, donation_type, amount, payment_method,
         category, item_name, quantity, unit, donation_date, notes)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)";

try {
    $stmt = mysqli_prepare($conn, $sql);

    mysqli_stmt_bind_param(
        $stmt,
        "sisdsssdsss",
        $receiptNo,
        $donorId,
        $type,
        $amount,
        $paymentMethod,
        $category,
        $itemName,
        $quantity,
        $unit,
        $date,
        $notes
    );

    mysqli_stmt_execute($stmt);

    echo json_encode([
        "success" => true,
        "message" => "Donation recorded successfully",
        "receipt_no" => $receiptNo,
        "donation_id" => mysqli_insert_id($conn)
    ]);

    mysqli_stmt_close($stmt);

} catch (Throwable $error) {
    http_response_code(500);
    echo json_encode([
        "success" => false,
        "message" => "Could not record donation. Check the donor and database details."
    ]);
}
?>
