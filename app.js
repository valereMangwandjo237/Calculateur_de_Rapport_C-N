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
    let action = "";
    let classe = "";
    let suggestionsHTML = "";

    // Récupération des totaux actuels pour le calcul de compensation
    let sommeProduitsActuels = 0;
    let masseTotaleActuelle = 0;

    dechetsCompost.forEach(dechet => {
        const masse = parseFloat(document.getElementById(`mass-${dechet.id}`).value) || 0;
        if (masse > 0) {
            sommeProduitsActuels += (masse * dechet.cn);
            masseTotaleActuelle += masse;
        }
    });

    // Détermination de l'état et calcul des suggestions si nécessaire
    if (R < 25.0) {
        interpretation = R < 15.0 ? "Trop azoté (Odeurs, ammoniac)" : "Légèrement azoté";
        classe = R < 15.0 ? "status-danger" : "status-warning";
        action = "Action conseillée : Ajoutez des matières carbonées pour équilibrer.";
        
        // Suggestion : utiliser de la sciure de bois (ID 5, CN = 350) ou de la paille (ID 12, CN = 150)
        const kgSciure = ((30 * masseTotaleActuelle) - sommeProduitsActuels) / (350 - 30);
        const kgPaille = ((30 * masseTotaleActuelle) - sommeProduitsActuels) / (150 - 30);
        
        suggestionsHTML = `
            <div style="margin-top: 15px; padding-top: 15px; border-top: 1px dashed #cbd5e1; text-align: left;">
                <strong style="color: #5d4037;">💡 Pour atteindre l'équilibre idéal (C/N = 30), vous pouvez ajouter au choix :</strong>
                <ul style="margin: 10px 0 0 20px; padding: 0;">
                    <li>🪵 <strong>${kgSciure.toFixed(2)} kg</strong> de Sciure de bois</li>
                    <li>🌾 <strong>${kgPaille.toFixed(2)} kg</strong> de Paille (riz, céréales)</li>
                </ul>
            </div>
        `;
    } else if (R >= 25.0 && R <= 35.0) {
        interpretation = "OPTIMAL ✓";
        action = "Conditions idéales : Votre mélange est parfaitement équilibré !";
        classe = "status-optimal";
    } else {
        interpretation = "Trop carboné (Décomposition très lente)";
        classe = "status-danger";
        action = "Action conseillée : Ajoutez des matières riches en azote.";
        
        // Suggestion : utiliser de la fiente de volaille (ID 9, CN = 15) ou des tontes de gazon (ID 10, CN = 15)
        // Formule : (SommeProduits - 30 * MasseTotale) / (30 - CN_compensateur)
        const kgFiente = (sommeProduitsActuels - (30 * masseTotaleActuelle)) / (30 - 15);
        const kgJeunesHerbes = (sommeProduitsActuels - (30 * masseTotaleActuelle)) / (30 - 15); 
        
        suggestionsHTML = `
            <div style="margin-top: 15px; padding-top: 15px; border-top: 1px dashed #cbd5e1; text-align: left;">
                <strong style="color: #5d4037;">💡 Pour atteindre l'équilibre idéal (C/N = 30), vous pouvez ajouter au choix :</strong>
                <ul style="margin: 10px 0 0 20px; padding: 0;">
                    <li>🐓 <strong>${kgFiente.toFixed(2)} kg</strong> de Fiente de volaille</li>
                    <li>🌿 <strong>${kgJeunesHerbes.toFixed(2)} kg</strong> de Tontes de gazon</li>
                </ul>
            </div>
        `;
    }

    // Affichage dans le HTML
    statusElem.innerHTML = `
        <strong>${interpretation}</strong><br>
        <span style="font-size: 0.95rem; color: #546e7a;">${action}</span>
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