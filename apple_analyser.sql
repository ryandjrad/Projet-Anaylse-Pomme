SET SQL_MODE = "NO_AUTO_VALUE_ON_ZERO";
START TRANSACTION;
SET time_zone = "+00:00";

--
-- Base de données : `apple_analyser`
--

-- --------------------------------------------------------

--
-- Structure de la table `souscription`
--

CREATE TABLE `souscription` (
  `id` int(50) NOT NULL,
  `label` varchar(255) NOT NULL,
  `analysesPerMonth` varchar(255) NOT NULL,
  `batchSize` varchar(255) NOT NULL,
  `historyDays` varchar(255) NOT NULL,
  `features` longtext CHARACTER SET utf8mb4 COLLATE utf8mb4_bin NOT NULL CHECK (json_valid(`features`))
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

INSERT INTO `souscription` (`id`, `label`, `analysesPerMonth`, `batchSize`, `historyDays`, `features`) VALUES
(1, 'Gratuit', '10', '5', '30', '[\"Analyse simple\",\"Historique limité\",\"Export basique\"]'),
(2, 'Essai gratuit', '50', '10', '60', '[\"Accès temporaire aux fonctionnalités Pro\",\"Analyse en lot limitée\",\"Dashboard limité\"]'),
(3, 'Professionnel', '500', '50', '365', '[\"Analyses illimitées\",\"Analyse en lot\",\"Historique complet avec photos\",\"Dashboard analytics\",\"Export avancé (Excel, PDF)\",\"API REST\",\"Support prioritaire\"]'),
(4, 'Entreprise', '-1', '200', '-1', '[\"Toutes les fonctionnalités Pro\",\"Multi-utilisateurs\",\"Intégration personnalisée\",\"Rapports automatisés\",\"Support dédié\",\"Formation incluse\"]');

-- --------------------------------------------------------

--
-- Structure de la table `user`
--

CREATE TABLE `user` (
  `id` int(50) NOT NULL,
  `lastName` varchar(255) NOT NULL,
  `firstName` varchar(255) NOT NULL,
  `email` varchar(255) NOT NULL,
  `password` varchar(512) NOT NULL,
  `souscriptionId` int(11) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

ALTER TABLE `souscription`
  ADD PRIMARY KEY (`id`);

--
-- Index pour la table `user`
--
ALTER TABLE `user`
  ADD PRIMARY KEY (`id`),
  ADD KEY `fk_user_souscription` (`souscriptionId`);

--
-- AUTO_INCREMENT pour les tables déchargées
--

--
-- AUTO_INCREMENT pour la table `souscription`
--
ALTER TABLE `souscription`
  MODIFY `id` int(50) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=5;

--
-- AUTO_INCREMENT pour la table `user`
--
ALTER TABLE `user`
  MODIFY `id` int(50) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=6;

--
-- Contraintes pour les tables déchargées
--

--
-- Contraintes pour la table `user`
--
ALTER TABLE `user`
  ADD CONSTRAINT `fk_user_souscription` FOREIGN KEY (`souscriptionId`) REFERENCES `souscription` (`id`);
COMMIT;

/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
