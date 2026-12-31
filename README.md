# Atelier des héros

[Ouvrir le créateur 3D](https://elzuzu.github.io/atelier-des-heros/)

Compose un personnage dans ton navigateur. Choisis son nom, sa race, son sexe et sa classe, puis ajuste son apparence. L’atelier est indépendant du jeu. Les profils et les classes décrivent le personnage sans simuler de combat.

- **Identité** sépare Homme ou Femme du profil Force ou Agilité. Le mutant et la mutante possèdent chacun leur modèle 3D, leurs cornes de cristal et leurs marques turquoise.
- **Corps** propose quatre gabarits et des réglages de proportions. Le sexe reste le même quand tu changes de gabarit ou tires une apparence au hasard.
- **Visage** permet de modifier les yeux, le nez, la mâchoire, le menton et le signe du visage.
- **Styles** propose onze coiffures et coiffes. Une coupe remplace les cheveux d’origine, y compris les queues et les rubans. **Naturel** remet la chevelure du modèle. Les personnages masculins peuvent aussi choisir leur barbe et sa teinte. Sur le gabarit humain massif, **Origine** rétablit la barbe du modèle.
- **Tenue** propose la peau, l’étoffe et l’aura, six armes et trois protections. **Cuirasse** remplace la tenue de voyage et les manchettes par le pourpoint, la protection du torse et les gantelets. **Panoplie** ajoute le casque et le bouclier. **Aucune** et **Bouclier** rétablissent la tenue de voyage. La coiffure revient quand tu retires le casque. Choisir une nouvelle coiffure sous la panoplie repasse à la cuirasse.
- **Monstre** propose huit compagnons animés. Ajuste leur taille, leur carrure, leur couleur et leur aura. Les mouvements de repos respectent la préférence de réduction des animations du navigateur.

Fais glisser le personnage pour le tourner. Un double clic le remet de face. La molette ou **V** change le cadrage. Les touches **3 à 6** sélectionnent les quatre rubriques des humanoïdes.

## Garder ou partager un héros

L’atelier enregistre le dernier personnage dans le stockage local du navigateur. **Exporter** propose un portrait PNG ou une fiche JSON. **Importer** rouvre une fiche de l’atelier. Les fiches équipées et leurs liens utilisent la version 3. Les fiches sans équipement utilisent toujours la version 2. Les anciennes fiches et les anciens liens restent lisibles. L’atelier reprend le sexe du modèle affiché à l’époque et retire la barbe et sa teinte des personnages féminins. Ce format est distinct d’une sauvegarde de jeu.

**Partager** produit un lien qui contient le nom et l’apparence après le signe `#`. N’inclus pas de données personnelles dans le nom. Toute personne ayant ce lien peut lire les choix et modifier sa copie. Les modifications ne changent pas le lien d’origine. L’application n’envoie aucune fiche à un serveur et n’utilise aucun service de suivi. Les ressources statiques sont hébergées sur GitHub Pages.

## Exécution locale

Le site nécessite WebGL 2 et JavaScript. Les ressources sont servies depuis le même dossier que la page. Depuis la racine du dépôt, lance un serveur HTTP local.

```sh
python -m http.server 8000 --bind 127.0.0.1
```

Ouvre [l’atelier local](http://127.0.0.1:8000/). Aucune compilation n’est nécessaire.

Le rendu utilise une sélection de modules de Three.js r188 incluse dans le dépôt avec [sa licence](lib/LICENSE-three.txt). Les modèles, teintes, déformations et ornements sont chargés à la demande. La page fonctionne sans compte ni téléchargement d’un moteur de jeu.
