# Atelier des héros

[Ouvrir le créateur 3D](https://elzuzu.github.io/atelier-des-heros/)

Compose un personnage dans ton navigateur. Choisis son nom, sa race, son sexe et sa classe, puis ajuste son apparence. L’atelier est indépendant du jeu. Les profils et les classes décrivent le personnage sans simuler de combat.

- **Identité** sépare Homme ou Femme du profil Force ou Agilité. Les mutants ont des cornes de cristal, des marques turquoise et une peau aux nuances lavande.
- **Corps** propose quatre gabarits et des réglages de proportions. Le sexe reste le même quand tu changes de gabarit ou tires une apparence au hasard.
- **Visage** permet de modifier les yeux, le nez, la mâchoire, le menton et le signe du visage.
- **Styles** propose onze coiffures et coiffes. Les personnages masculins peuvent aussi porter une barbe et choisir sa teinte. Le modèle masculin massif conserve sa barbe de base.
- **Teintes** permet de changer la peau, l’étoffe et l’aura.
- **Monstre** propose huit formes avec leurs propres réglages.

Fais glisser le personnage pour le tourner. Un double clic le remet de face. La molette ou **V** change le cadrage. Les touches **3 à 6** sélectionnent les quatre rubriques des humanoïdes.

## Garder ou partager un héros

L’atelier enregistre le dernier personnage dans le stockage local du navigateur. **Exporter** propose un portrait PNG ou une fiche JSON. **Importer** rouvre une fiche de l’atelier. Les anciens fichiers et les liens de première génération restent lisibles. L’atelier reprend le sexe du modèle affiché à l’époque et retire la barbe et sa teinte des personnages féminins. Ce format est distinct d’une sauvegarde de jeu.

**Partager** produit un lien qui contient le nom et l’apparence après le signe `#`. N’inclus pas de données personnelles dans le nom. Toute personne ayant ce lien peut lire les choix et modifier sa copie. Les modifications ne changent pas le lien d’origine. L’application n’envoie aucune fiche à un serveur et n’utilise aucun service de suivi. Les ressources statiques sont hébergées sur GitHub Pages.

## Exécution locale

Le site nécessite WebGL 2 et JavaScript. Les ressources sont servies depuis le même dossier que la page. Depuis la racine du dépôt, lance un serveur HTTP local.

```sh
python -m http.server 8000 --bind 127.0.0.1
```

Ouvre [l’atelier local](http://127.0.0.1:8000/). Aucune compilation n’est nécessaire.

Le rendu utilise une sélection de modules de Three.js r188 incluse dans le dépôt avec [sa licence](lib/LICENSE-three.txt). Les modèles, teintes, déformations et ornements sont chargés à la demande. La page fonctionne sans compte ni téléchargement d’un moteur de jeu.
