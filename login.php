<!DOCTYPE html>
<html lang="fr">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>AppleAnalyzer - Connexion</title>
    <link rel="stylesheet" href="css/style.css" />
  </head>
  <body>
    <main class="main">
      <div class="container">
        <div class="upload-card" style="max-width: 560px; margin: 48px auto">
          <div class="upload-content">
            <div class="upload-icon">🍎</div>
            <h2>Bienvenue sur AppleAnalyzer</h2>
            <p>Saisissez vos identifiants ou créez un compte pour démarrer</p>

            <div
              class="auth-tabs"
              style="
                display: flex;
                gap: 8px;
                justify-content: center;
                margin: 16px 0;
              "
            >
              <button class="btn btn-secondary" id="loginTabBtn">
                Connexion
              </button>
              <button class="btn" id="registerTabBtn">Inscription</button>
            </div>

            <form id="loginForm" action="php/login.php" method="post" class="auth-form" style="display: block">
              <div class="form-group">
                <label class="form-label">Email</label>
                <input type="email" name="email" class="form-input" required />
              </div>
              <div class="form-group">
                <label class="form-label">Mot de passe</label>
                <input
                  type="password"
                  name="password"
                  class="form-input"
                  required
                />
              </div>
              <button type="submit" class="btn btn-primary" style="width: 100%">
                Se connecter
              </button>
            </form>

            <form id="registerForm" action="php/register.php" method="post" class="auth-form" style="display: none">
              <div class="form-group">
                <label class="form-label">Nom</label>
                <input type="text" name="lastName" class="form-input" required />
              </div>
              <div class="form-group">
                <label class="form-label">Prénom</label>
                <input type="text" name="firstName" class="form-input" required />
              </div>
              <div class="form-group">
                <label class="form-label">Email</label>
                <input type="email" name="email" class="form-input" required />
              </div>
              <div class="form-group">
                <label class="form-label">Mot de passe</label>
                <input
                  type="password"
                  name="password"
                  class="form-input"
                  required
                  minlength="6"
                />
              </div>
              <button type="submit" class="btn btn-primary" style="width: 100%">
                Créer un compte (Essai gratuit 14j)
              </button>
            </form>

            <div style="margin-top: 16px; text-align: center">
              <a href="index.html">← Retour à l'accueil</a>
            </div>
          </div>
        </div>
      </div>
    </main>

    <?php
      session_start();
      $errorMessage = $_SESSION['errorMessage'] ?? '';
      $successMessage = $_SESSION['successMessage'] ?? '';

      // Supprime les messages après affichage
      unset($_SESSION['errorMessage'], $_SESSION['successMessage']);
    ?>

    <div class="toast-container" id="toastContainer">
        <?php if ($errorMessage): ?>
            <div><?= htmlspecialchars($errorMessage) ?></div>
        <?php endif; ?>
        <?php if ($successMessage): ?>
            <div><?= htmlspecialchars($successMessage) ?></div>
        <?php endif; ?>
    </div>

    <!-- <script src="js/auth-manager.js"></script> -->
    <script>
      // Tabs
      const loginTabBtn = document.getElementById("loginTabBtn");
      const registerTabBtn = document.getElementById("registerTabBtn");
      const loginForm = document.getElementById("loginForm");
      const registerForm = document.getElementById("registerForm");
      function setTab(mode) {
        if (mode === "login") {
          loginForm.style.display = "block";
          registerForm.style.display = "none";
          loginTabBtn.classList.add("btn-secondary");
          registerTabBtn.classList.remove("btn-secondary");
        } else {
          loginForm.style.display = "none";
          registerForm.style.display = "block";
          loginTabBtn.classList.remove("btn-secondary");
          registerTabBtn.classList.add("btn-secondary");
        }
      }
      loginTabBtn.addEventListener("click", () => setTab("login"));
      registerTabBtn.addEventListener("click", () => setTab("register"));

      // Submit handlers
      // loginForm.addEventListener("submit", async (e) => {
      //   e.preventDefault();
      //   const form = new FormData(loginForm);
      //   try {
      //     await authManager.login({
      //       email: form.get("email"),
      //       password: form.get("password"),
      //     });
      //     // Redirection par rôle
      //     const user = authManager.getCurrentUser();
      //     if (
      //       user &&
      //       (user.userType === "pro" ||
      //         user.userType === "enterprise" ||
      //         user.userType === "admin" ||
      //         user.subscription?.plan === "free_trial")
      //     ) {
      //       window.location.href = "index-pro.html";
      //     } else {
      //       window.location.href = "index.html";
      //     }
      //   } catch (err) {
      //     alert(err.message || "Erreur de connexion");
      //   }
      // });

      // registerForm.addEventListener("submit", async (e) => {
      //   e.preventDefault();
      //   const form = new FormData(registerForm);
      //   try {
      //     await authManager.register({
      //       name: form.get("name"),
      //       email: form.get("email"),
      //       password: form.get("password"),
      //     });
      //     // Redirige vers Pro en essai gratuit
      //     window.location.href = "index-pro.html";
      //   } catch (err) {
      //     alert(err.message || "Erreur d'inscription");
      //   }
      // });
    </script>
  </body>
</html>
