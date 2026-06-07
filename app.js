document.addEventListener("DOMContentLoaded", () => {
    afficherDechets();

    const btnCalculer = document.getElementById("btn-calculer");
    btnCalculer.addEventListener("click", demarrerCalcul);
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

    if (R < 15) {
        interpretation = "Trop azoté (Odeurs, ammoniac)";
        action = "Action : Ajoutez des matières brunes (Sciure de bois, Paille, Feuilles mortes).";
        classe = "status-danger";
    } else if (R >= 15 && R < 25) {
        interpretation = "Légèrement azoté";
        action = "Action : Ajoutez un peu de matières carbonées pour stabiliser.";
        classe = "status-warning";
    } else if (R >= 25 && R <= 35) {
        interpretation = "OPTIMAL ✓";
        action = "Conditions idéales : Ne changez rien !";
        classe = "status-optimal";
    } else {
        interpretation = "Trop carboné (Décomposition très lente)";
        action = "Action : Ajoutez des matières azotées (Fientes de volaille, Urine, Déchets verts).";
        classe = "status-danger";
    }

    statusElem.innerHTML = `<strong>${interpretation}</strong><br><small>${action}</small>`;
    display.className = "result-display " + classe;
}