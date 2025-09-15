<?php
session_start();
require_once('./bdd.php');

$email = trim($_POST['email'] ?? '');
$password = $_POST['password'] ?? '';

if (!$email || !$password) {
    $_SESSION['errorMessage'] = "Tous les champs sont requis.";
    header("Location: ../login.php");
    exit();
}

$pdo = getConnection();

$stmt = $pdo->prepare("
    SELECT u.*, s.id AS subscriptionId, s.label, s.analysesPerMonth, s.batchSize, s.historyDays, s.features
    FROM user u
    LEFT JOIN souscription s ON u.souscriptionId = s.id
    WHERE u.email = :email
");
$stmt->execute(['email' => $email]);
$user = $stmt->fetch();

if (!$user || !password_verify($password, $user['password'])) {
    $_SESSION['errorMessage'] = "Email ou mot de passe incorrect.";
    header("Location: ../login.php");
    exit();
}

// Séparer les infos de la souscription
$_SESSION['user'] = [
    'id' => $user['id'],
    'firstName' => $user['firstName'],
    'lastName' => $user['lastName'],
    'email' => $user['email'],
    'souscriptionId' => $user['souscriptionId'],
    'subscription' => [
        'id' => $user['subscriptionId'],
        'label' => $user['label'],
        'analysesPerMonth' => $user['analysesPerMonth'],
        'batchSize' => $user['batchSize'],
        'historyDays' => $user['historyDays'],
        'features' => json_decode($user['features'], true)
    ]
];

$_SESSION['successMessage'] = "Bienvenue, " . $user['firstName'] . "!";

header("Location: ../index.html");
exit();
