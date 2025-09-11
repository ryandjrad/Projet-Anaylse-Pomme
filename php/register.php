<?php
session_start();
require_once('./bdd.php');

$firstName = trim($_POST['firstName'] ?? '');
$lastName  = trim($_POST['lastName'] ?? '');
$email     = trim($_POST['email'] ?? '');
$password  = $_POST['password'] ?? '';

if (!$firstName || !$lastName || !$email || !$password) {
    $_SESSION['errorMessage'] = "Tous les champs sont requis.";
    return header("Location: ../login.php");
}
$pdo = getConnection();

// Vérifie si l'utilisateur existe déjà
$stmt = $pdo->prepare("SELECT id FROM user WHERE email = :email");
$stmt->execute(['email' => $email]);
$user = $stmt->fetch();

if ($user) {
    $_SESSION['errorMessage'] = "Cet email est déjà utilisé.";
    return header("Location: ../login.php");
}

// Hash du mot de passe
$hashedPassword = password_hash($password, PASSWORD_BCRYPT);

$stmt = $pdo->prepare("
    INSERT INTO user (firstName, lastName, email, password, souscriptionId)
    VALUES (:first, :last, :email, :pwd, :sub)
");

$stmt->execute([
    'first' => $firstName,
    'last'  => $lastName,
    'email' => $email,
    'pwd'   => $hashedPassword,
    'sub'   => 1
]);

$_SESSION['successMessage'] = "Compte créé avec succès ! Connectez-vous.";

header("Location: ../login.php");