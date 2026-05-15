<?php
if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    header('Content-Type: application/json; charset=utf-8');
    echo json_encode([ 'success' => false, 'errors' => ['Neplatný požadavek.'] ]);
    exit;
}

$name = trim($_POST['name'] ?? '');
$email = trim($_POST['email'] ?? '');
$phone = trim($_POST['phone'] ?? '');
$date = trim($_POST['date'] ?? '');
$time = trim($_POST['time'] ?? '');
$people = trim($_POST['people'] ?? '');
$ticketType = trim($_POST['ticket_type'] ?? '');
$errors = [];

if ($name === '' || $email === '' || $phone === '' || $date === '' || $time === '' || $people === '' || $ticketType === '') {
    $errors[] = 'Vyplňte prosím všechna pole.';
}

if ($email !== '' && !filter_var($email, FILTER_VALIDATE_EMAIL)) {
    $errors[] = 'Zadejte prosím platný e-mail.';
}

if ($phone !== '' && !preg_match('/^[0-9 +()\-]+$/', $phone)) {
    $errors[] = 'Zadejte prosím platné telefonní číslo.';
}

if ($people !== '' && (!is_numeric($people) || (int)$people < 1)) {
    $errors[] = 'Počet osob musí být aspoň 1.';
}

$csvFile = __DIR__ . '/reservations.csv';
if (empty($errors)) {
    $isNew = !file_exists($csvFile);
    $handle = fopen($csvFile, 'a');
    if ($handle === false) {
        $errors[] = 'Nepodařilo se uložit rezervaci. Zkuste to prosím znovu.';
    } else {
        if ($isNew) {
            fputcsv($handle, ['Date', 'Time', 'Name', 'Email', 'Phone', 'People', 'Ticket type', 'Created']);
        }
        fputcsv($handle, [$date, $time, $name, $email, $phone, $people, $ticketType, date('c')]);
        fclose($handle);
    }
}

$success = empty($errors);
header('Content-Type: application/json; charset=utf-8');
echo json_encode([
    'success' => $success,
    'errors' => $errors,
    'date' => $date,
    'time' => $time,
]);
exit;
