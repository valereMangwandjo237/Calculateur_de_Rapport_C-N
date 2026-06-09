document.addEventListener("DOMContentLoaded", () => {
    afficherDechets();

    const btnCalculer = document.getElementById("btn-calculer");
    btnCalculer.addEventListener("click", demarrerCalcul);

    // Ligne à ajouter pour le bouton reset :
    const btnReset = document.getElementById("btn-reset");
    btnReset.addEventListener("click", reinitialiserApplication);
});

function afficherDechets() {
    const conteneurDemandes = document.getElementById("groupe-demandes");
    const conteneurRecommandes = document.getElementById("groupe-recommandes");

    dechetsCompost.forEach(dechet => {
        const dechetRow = document.createElement("div");
        dechetRow.className = "dechet-item";
        dechetRow.innerHTML = `
            <div class="dechet-info">
                <span class="dechet-name">${dechet.nom}</span>
                <span class="dechet-cn">C/N: ${dechet.cn}</span>
            </div>
            <div class="dechet-input-wrapper">
                <input type="number" class="mass-input" id="mass-${dechet.id}" min="0" value="0" step="0.1">
                <span class="unit">kg</span>
            </div>
        `;
        (dechet.groupe === "demandes" ? conteneurDemandes : conteneurRecommandes).appendChild(dechetRow);
    });
}

function demarrerCalcul() {
    const resultDisplay = document.getElementById("result-display");
    const btn = document.getElementById("btn-calculer");
    
    // Créer ou afficher le loader
    let loader = document.getElementById("loader");
    if(!loader) {
        loader = document.createElement("div");
        loader.id = "loader";
        loader.className = "loader";
        btn.parentNode.insertBefore(loader, btn.nextSibling);
    }

    // Phase visuelle
    resultDisplay.style.display = "none";
    loader.style.display = "block";
    btn.disabled = true;

    setTimeout(() => {
        const resultat = calculerRapport();
        afficherResultat(resultat);
        loader.style.display = "none";
        btn.disabled = false;
        resultDisplay.style.display = "block";
    }, 1500); // 1.5 secondes de réflexion simulée
}

function calculerRapport() {
    let sommeProduits = 0;
    let masseTotale = 0;

    dechetsCompost.forEach(dechet => {
        const masse = parseFloat(document.getElementById(`mass-${dechet.id}`).value) || 0;
        if (masse > 0) {
            sommeProduits += (masse * dechet.cn);
            masseTotale += masse;
        }
    });

    if (masseTotale === 0) return null;
    return (sommeProduits / masseTotale).toFixed(1);
}

function afficherResultat(R) {
    const valElem = document.getElementById("cn-value");
    const statusElem = document.getElementById("cn-status");
    const display = document.getElementById("result-display");

    if (R === null) {
        valElem.innerText = "0";
        statusElem.innerText = "Veuillez entrer au moins une masse.";
        return;
    }

    valElem.innerText = R;
    let interpretation = "";
    let consequences = "";
    let action = "";
    let classe = "";
    let suggestionsHTML = "";

    // Recalcul des totaux actuels pour les formules de compensation
    let sommeProduitsActuels = 0;
    let masseTotaleActuelle = 0;

    dechetsCompost.forEach(dechet => {
        const masse = parseFloat(document.getElementById(`mass-${dechet.id}`).value) || 0;
        if (masse > 0) {
            sommeProduitsActuels += (masse * dechet.cn);
            masseTotaleActuelle += masse;
        }
    });

    // Application stricte des 4 cas du tableau + la remarque (35-40)
    if (R < 15) {
        // CAS 1 : Trop azoté
        interpretation = "Trop azoté";
        consequences = "Dégagement d'ammoniac, odeurs, surchauffe";
        action = "Ajouter des matières brunes (sciure, paille, feuilles mortes)";
        classe = "status-danger";

        // Formule pour cible C/N = 30 : Kg = ((30 * M_tot) - S_prod) / (CN_ajoute - 30)
        const kgSciure = ((30 * masseTotaleActuelle) - sommeProduitsActuels) / (350 - 30);
        const kgPaille = ((30 * masseTotaleActuelle) - sommeProduitsActuels) / (150 - 30);
        const kgFeuilles = ((30 * masseTotaleActuelle) - sommeProduitsActuels) / (80 - 30);

        suggestionsHTML = `
            <div style="margin-top: 15px; padding-top: 15px; border-top: 1px dashed #cbd5e1; text-align: left;">
                <strong style="color: #c62828;">⚠️ Pour corriger ce mélange et atteindre l'optimum (C/N = 30), ajoutez au choix :</strong>
                <ul style="margin: 10px 0 0 20px; padding: 0;">
                    <li>🪵 <strong>${kgSciure.toFixed(2)} kg</strong> de Sciure de bois</li>
                    <li>🌾 <strong>${kgPaille.toFixed(2)} kg</strong> de Paille (riz, céréales)</li>
                    <li>🍂 <strong>${kgFeuilles.toFixed(2)} kg</strong> de Feuilles mortes</li>
                </ul>
            </div>
        `;

    } else if (R >= 15 && R < 25) {
        // CAS 2 : Légèrement azoté
        interpretation = "Légèrement azoté";
        consequences = "Décomposition rapide mais pertes en N";
        action = "Ajouter légèrement des matières carbonées";
        classe = "status-warning";

        const kgSciure = ((30 * masseTotaleActuelle) - sommeProduitsActuels) / (350 - 30);
        const kgPaille = ((30 * masseTotaleActuelle) - sommeProduitsActuels) / (150 - 30);

        suggestionsHTML = `
            <div style="margin-top: 15px; padding-top: 15px; border-top: 1px dashed #cbd5e1; text-align: left;">
                <strong style="color: #e65100;">💡 Pour stabiliser et atteindre l'optimum (C/N = 30), ajoutez légèrement au choix :</strong>
                <ul style="margin: 10px 0 0 20px; padding: 0;">
                    <li>🪵 <strong>${kgSciure.toFixed(2)} kg</strong> de Sciure de bois</li>
                    <li>🌾 <strong>${kgPaille.toFixed(2)} kg</strong> de Paille</li>
                </ul>
            </div>
        `;

    } else if (R >= 25 && R <= 35) {
        // CAS 3 : OPTIMAL
        interpretation = "OPTIMAL ✓";
        consequences = "Activité microbienne maximale, pas d'odeurs";
        action = "Maintenir cet équilibre — conditions idéales";
        classe = "status-optimal";
        suggestionsHTML = ""; // Pas besoin de suggestions

    } else if (R > 35 && R <= 40) {
        // REMARQUE : Entre 35 et 40 (Acceptable mais pas optimal)
        interpretation = "Acceptable (Non optimal)";
        consequences = "Décomposition légèrement ralentie";
        action = "Le mélange est tolérable, vous pouvez le laisser ainsi ou ajouter un tout petit peu d'azote.";
        classe = "status-optimal"; // Couleur verte ou neutre car c'est acceptable
        suggestionsHTML = "";

    } else {
        // CAS 4 : Trop carboné (R > 40)
        interpretation = "Trop carboné";
        consequences = "Décomposition lente, pas de montée en T°";
        action = "Ajouter des matières azotées (fumier, déchets verts, fientes)";
        classe = "status-danger";

        // Formule pour cible C/N = 30 : Kg = (S_prod - (30 * M_tot)) / (30 - CN_ajoute)
        const kgFiente = (sommeProduitsActuels - (30 * masseTotaleActuelle)) / (30 - 15);
        const kgMouton = (sommeProduitsActuels - (30 * masseTotaleActuelle)) / (30 - 20);

        suggestionsHTML = `
            <div style="margin-top: 15px; padding-top: 15px; border-top: 1px dashed #cbd5e1; text-align: left;">
                <strong style="color: #c62828;">⚠️ Pour accélérer la décomposition et atteindre l'optimum (C/N = 30), ajoutez au choix :</strong>
                <ul style="margin: 10px 0 0 20px; padding: 0;">
                    <li>🐓 <strong>${kgFiente.toFixed(2)} kg</strong> de Fiente de volaille</li>
                    <li>🐑 <strong>${kgMouton.toFixed(2)} kg</strong> de Fumier de mouton</li>
                </ul>
            </div>
        `;
    }

    // Affichage structuré du résultat dans l'interface
    statusElem.innerHTML = `
        <div style="font-size: 1.3rem; margin-bottom: 5px;"><strong>${interpretation}</strong></div>
        <div style="font-size: 0.95rem; color: #546e7a; margin-bottom: 5px;"><em>Conséquences : ${consequences}</em></div>
        <div style="font-size: 1rem; color: #37474f; font-weight: 500;">👉 ${action}</div>
        ${suggestionsHTML}
    `;
    
    display.className = "result-display " + classe;
}

function reinitialiserApplication() {
    // 1. Remettre tous les inputs à 0
    dechetsCompost.forEach(dechet => {
        const input = document.getElementById(`mass-${dechet.id}`);
        if (input) {
            input.value = 0;
        }
    });

    // 2. Masquer le bloc de résultat
    const resultDisplay = document.getElementById("result-display");
    resultDisplay.style.display = "none";

    // 3. Masquer le loader s'il est visible et réactiver le bouton calculer
    const loader = document.getElementById("loader");
    if (loader) {
        loader.style.display = "none";
    }
    document.getElementById("btn-calculer").disabled = false;
}