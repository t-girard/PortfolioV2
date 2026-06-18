document.addEventListener("DOMContentLoaded", () => {
    const indexContainer = document.querySelector(".indexContainer");
    const projetsContainer = document.getElementById("projetsContainer");
    const infosContainer = document.getElementById("infosContainer");
    const capgeminiContainer = document.getElementById("capgeminiContainer");
    const proxizenContainer = document.getElementById("proxizenContainer");
    const tpapiContainer = document.getElementById("tpapiContainer");
    const gventContainer = document.getElementById("gventContainer");
    const carnetContainer = document.getElementById("carnetContainer");
    const columns = Array.from(document.querySelectorAll(".column"));
    const homeLink = document.getElementById("homeLink");
    const langBtn = document.getElementById("langBtn");
    const langLink = document.getElementById("langLink");
    const btnEnSavoirPlus = document.querySelectorAll('.bouton-ensavoirplus');
    const btnRetour = document.querySelectorAll('.btnRetour');

    function changerAffichage(event) {
        // 1. On force l'animation en mode "fade" pour éviter le slide
        indexContainer.setAttribute("data-anim", "fade");

        const btn = event.currentTarget;
        
        // On remonte tout en haut de la colonne active
        const colonneActive = document.querySelector(".column.active");
        if (colonneActive) {
            colonneActive.scrollTop = 0;
        }

        // Logique pour trouver quel container ouvrir
        // Si c'est un bouton "En savoir plus", on cherche le container lié
        if (btn.classList.contains('bouton-ensavoirplus')) {
            const projetTitre = btn.closest('article').querySelector('h1').innerText.toLowerCase();
            projetsContainer.classList.add("hidden");

            if (projetTitre.includes("capgemini")) {
                document.getElementById("capgeminiContainer").classList.remove("hidden");
            } else if (projetTitre.includes("alten")) {
                document.getElementById("altenContainer").classList.remove("hidden");
            } else if (projetTitre.includes("pong")) {
                document.getElementById("pongContainer").classList.remove("hidden");
            } else if (projetTitre.includes("proxizen")) {
                document.getElementById("proxizenContainer").classList.remove("hidden");
            } else if (projetTitre.includes("tpapi")) {
                document.getElementById("tpapiContainer").classList.remove("hidden");
            } else if (projetTitre.includes("gvent")) {
                document.getElementById("gventContainer").classList.remove("hidden");
            } else if (projetTitre.includes("carnet") || projetTitre.includes("internship")) {
                document.getElementById("carnetContainer").classList.remove("hidden");
            }
        } 
        // Si c'est un bouton "Retour"
        else if (btn.classList.contains('btnRetour')) {
            // On cache tous les containers de détails
            document.getElementById("capgeminiContainer").classList.add("hidden");
            document.getElementById("altenContainer").classList.add("hidden");
            document.getElementById("pongContainer").classList.add("hidden");
            document.getElementById("proxizenContainer").classList.add("hidden");
            document.getElementById("tpapiContainer").classList.add("hidden");
            document.getElementById("gventContainer").classList.add("hidden");
            document.getElementById("carnetContainer").classList.add("hidden");
            // On réaffiche la liste principale
            projetsContainer.classList.remove("hidden");
        }
    }
    btnEnSavoirPlus.forEach(btn => {
        btn.addEventListener('click', changerAffichage);
    });
    btnRetour.forEach(btn => {
        btn.addEventListener('click', changerAffichage);
    });

    // 1. BOUTON LANGUE (FIX)
    langBtn.addEventListener("click", (e) => {
        e.stopPropagation();
        langLink.classList.toggle("visible");
    });

    document.addEventListener("click", () => {
        langLink.classList.remove("visible");
    });

    // 2. OUVERTURE COLONNE
    columns.forEach(col => {
        col.addEventListener("click", function() {
            if (this.classList.contains("active") || indexContainer.classList.contains("expanding")) return;
            
            indexContainer.setAttribute("data-anim", "fade");
            indexContainer.classList.add("expanding");
            this.classList.add("active");
            this.scrollTop = 0;
        });
    });

    // 3. RETOUR ACCUEIL (RELOAD)
    homeLink.addEventListener("click", (e) => {
        if (indexContainer.classList.contains("expanding")) {
            e.preventDefault();
            // on récupère le lien du HTML actuel pour raffraîchir la page
            window.location.href = homeLink.getAttribute("href"); 
        }
    });

    // 4. NAVIGATION INTERNE CIRCULAIRE
    document.querySelectorAll(".btn-nav").forEach(btn => {
        btn.addEventListener("click", (e) => {
            e.preventDefault();
            e.stopPropagation();

            const activeCol = document.querySelector(".column.active");
            
            // --- LOGIQUE SPÉCIFIQUE AUX DÉTAILS DE PROJETS (AVEC SLIDE) ---
            if (activeCol && activeCol.id === "indexProjet" && projetsContainer.classList.contains("hidden")) {
                
                const detailContainers = ["capgeminiContainer", "altenContainer", "pongContainer", "proxizenContainer", "tpapiContainer", "gventContainer", "carnetContainer"];
                let currentIndex = detailContainers.findIndex(id => 
                    !document.getElementById(id).classList.contains("hidden")
                );

                // 1. Déterminer la direction et le prochain index
                let animDir = "";
                let nextIndex = 0;

                if (btn.classList.contains("btnRight")) {
                    animDir = "right"; // Le contenu vient de la droite (slideInRight)
                    nextIndex = (currentIndex + 1) % detailContainers.length;
                } else {
                    animDir = "left"; // Le contenu vient de la gauche (slideInLeft)
                    nextIndex = (currentIndex - 1 + detailContainers.length) % detailContainers.length;
                }

                // 2. Cacher l'ancien, afficher le nouveau
                document.getElementById(detailContainers[currentIndex]).classList.add("hidden");
                const nextSection = document.getElementById(detailContainers[nextIndex]);
                nextSection.classList.remove("hidden");

                // 3. Forcer le redémarrage de l'animation (Astuce du Reflow)
                indexContainer.setAttribute("data-anim", "none"); 
                void indexContainer.offsetWidth; // Cette ligne force le navigateur à valider le changement
                indexContainer.setAttribute("data-anim", animDir);

                activeCol.scrollTop = 0;
                return; 
            }

            // --- LOGIQUE DE NAVIGATION ENTRE COLONNES ---
            const targetId = btn.getAttribute("data-target");
            const targetCol = document.getElementById(targetId);

            if (!targetCol || targetCol === activeCol) return;

            const activeIndex = columns.indexOf(activeCol);
            const targetIndex = columns.indexOf(targetCol);

            let animDir = "";
            if (targetIndex == 2 && activeIndex == 0) {
                animDir = "left";
            } else if(targetIndex == 0 && activeIndex == 2){
                animDir = "right";
            } else {
                animDir = (targetIndex < activeIndex) ? "left" : "right";
            }

            indexContainer.setAttribute("data-anim", animDir);

            // On bloque temporairement l'animation de taille des colonnes
            indexContainer.classList.add("swapping");
            
            activeCol.classList.remove("active");
            targetCol.classList.add("active");
            targetCol.scrollTop = 0;

            // On réactive les animations une fraction de seconde plus tard
            setTimeout(() => {
                indexContainer.classList.remove("swapping");
            }, 50);
        });

        // --- GESTION DE LA MODAL (LIGHTBOX) POUR LA GALERIE ---
        const modal = document.getElementById("imageModal");
        const modalImg = document.getElementById("img01");
        const closeModal = document.querySelector(".close-modal");
        const galleryImages = document.querySelectorAll(".gallery-img");

        if (modal && modalImg && closeModal) {
            // Ouvrir la modale au clic sur une image
            galleryImages.forEach(img => {
                img.addEventListener("click", function() {
                    modal.classList.remove("hidden");
                    // On donne à l'image grand format la même source que la miniature cliquée
                    modalImg.src = this.src; 
                });
            });

            // Fermer la modale au clic sur la croix
            closeModal.addEventListener("click", () => {
                modal.classList.add("hidden");
                modalImg.src = ""; // On vide la source pour éviter un flash visuel à la prochaine ouverture
            });

            // Fermer la modale si on clique n'importe où autour de l'image (dans le fond noir)
            modal.addEventListener("click", (e) => {
                if (e.target === modal) {
                    modal.classList.add("hidden");
                    modalImg.src = "";
                }
            });
        }
    });

    // --- ANIMATION AU SCROLL POUR LES PROJETS ---
    const colonneProjet = document.getElementById("indexProjet");
    
    function gererAffichageAuScroll() {
        // On s'assure que la colonne "Projets" est ouverte et que la liste n'est pas cachée par les détails d'un projet
        if (!colonneProjet.classList.contains("active") || projetsContainer.classList.contains("hidden")) return;

        const projets = projetsContainer.querySelectorAll(".projet");
        const colRect = colonneProjet.getBoundingClientRect();
        
        // On calcule le centre vertical de la zone d'affichage
        const centreColonne = colRect.top + (colRect.height / 2);

        projets.forEach(projet => {
            const rect = projet.getBoundingClientRect();
            const centreProjet = rect.top + (rect.height / 2);
            
            // On calcule la distance absolue entre le centre du projet et le centre de la colonne
            const distance = Math.abs(centreColonne - centreProjet);
            
            // On définit à partir de quelle distance l'élément commence à disparaître (ici, les 2/3 de la hauteur)
            const distanceMax = colRect.height / 1.5; 
            
            // Le ratio vaut 1 quand on est parfaitement au centre, et tend vers 0 en s'éloignant
            let ratio = 1 - (distance / distanceMax);
            
            // On limite le ratio pour que l'élément ne disparaisse jamais totalement (min 0.3) et ne dépasse pas 1
            ratio = Math.max(0.3, Math.min(1, ratio));

            // On applique le style : l'élément s'estompe et rapetisse légèrement aux bords
            projet.style.opacity = ratio;
            projet.style.transform = `scale(${0.85 + (ratio * 0.15)})`; 
        });
    }

    // Écouteur de scroll optimisé avec requestAnimationFrame pour éviter les saccades
    let enTrainDeScroller = false;
    colonneProjet.addEventListener("scroll", () => {
        if (!enTrainDeScroller) {
            window.requestAnimationFrame(() => {
                gererAffichageAuScroll();
                enTrainDeScroller = false;
            });
            enTrainDeScroller = true;
        }
    });

    // S'assurer que l'effet s'applique bien dès l'ouverture de la colonne
    const observer = new MutationObserver((mutations) => {
        mutations.forEach(mutation => {
            if (mutation.attributeName === "class" && colonneProjet.classList.contains("active")) {
                let startTime = performance.now();
                
                function animerOuverture(currentTime) {
                    gererAffichageAuScroll();
                    // On continue d'actualiser à 60 FPS pendant les 1000ms de l'animation CSS
                    if (currentTime - startTime < 1100) {
                        requestAnimationFrame(animerOuverture);
                    }
                }
                
                // On lance le calcul immédiatement dès le clic, sans attendre
                requestAnimationFrame(animerOuverture);
            }
        });
    });
    observer.observe(colonneProjet, { attributes: true });

    // Mettre à jour l'effet lorsqu'on clique sur un bouton "Retour" depuis un projet spécifique
    btnRetour.forEach(btn => {
        btn.addEventListener('click', () => {
            requestAnimationFrame(gererAffichageAuScroll);
        });
    });

    // --- ANIMATION AU SCROLL POUR LE PARCOURS ---
    const colonneParcours = document.getElementById("indexParcours");
    const itemsParcours = document.querySelectorAll(".v-item");
    
    function gererAffichageParcoursAuScroll() {
        // On s'assure que la colonne "Parcours" est ouverte
        if (!colonneParcours.classList.contains("active")) return;

        const colRect = colonneParcours.getBoundingClientRect();
        const centreColonne = colRect.top + (colRect.height / 2);

        itemsParcours.forEach(item => {
            const rect = item.getBoundingClientRect();
            const centreItem = rect.top + (rect.height / 2);
            
            const distance = Math.abs(centreColonne - centreItem);
            const distanceMax = colRect.height / 1.5; 
            
            let ratio = 1 - (distance / distanceMax);
            ratio = Math.max(0.3, Math.min(1, ratio));

            item.style.opacity = ratio;
            item.style.transform = `scale(${0.85 + (ratio * 0.15)})`; 
        });
    }

    // Écouteur de scroll pour la colonne Parcours
    let enTrainDeScrollerParcours = false;
    colonneParcours.addEventListener("scroll", () => {
        if (!enTrainDeScrollerParcours) {
            window.requestAnimationFrame(() => {
                gererAffichageParcoursAuScroll();
                enTrainDeScrollerParcours = false;
            });
            enTrainDeScrollerParcours = true;
        }
    });

    // Observer pour actualiser pendant l'animation d'ouverture de la colonne Parcours
    const observerParcours = new MutationObserver((mutations) => {
        mutations.forEach(mutation => {
            if (mutation.attributeName === "class" && colonneParcours.classList.contains("active")) {
                let startTime = performance.now();
                
                function animerOuvertureParcours(currentTime) {
                    gererAffichageParcoursAuScroll();
                    // On garde 1100ms pour correspondre à ton nouveau délai d'animation de 1s
                    if (currentTime - startTime < 1100) { 
                        requestAnimationFrame(animerOuvertureParcours);
                    }
                }
                
                requestAnimationFrame(animerOuvertureParcours);
            }
        });
    });
    observerParcours.observe(colonneParcours, { attributes: true });
});

window.addEventListener("load", () => {
        const canvas = document.getElementById("backgroundLines");
        const ctx = canvas.getContext("2d");

        function resize() {
            canvas.width = window.innerWidth;
            canvas.height = window.innerHeight;
        }
        resize();
        window.addEventListener("resize", resize);

        const lines = [];

        function createLine() {
            // Point de départ légèrement en dehors de l'écran (en haut à gauche)
            const startX = -50;
            const startY = (Math.random() * -2000 + 1000);

            const speed = 2 + Math.random() * 2; // vitesse modérée

            lines.push({
                x: startX,
                y: startY,
                length: 150 + Math.random() * 150,
                speed,
                // angle fixe : diagonale haut-gauche → bas-droite
                angle: Math.PI / 6, 
                alpha: 0.25 + Math.random() * 0.35
            });
        }

        function animate() {
            ctx.clearRect(0, 0, canvas.width, canvas.height);

            ctx.lineWidth = 1; // TRAITS PLUS FINS

            lines.forEach((line, i) => {
                ctx.strokeStyle = `rgba(0, 200, 255, ${line.alpha})`;
                ctx.shadowColor = "rgba(3, 44, 65, 0.8)";
                ctx.shadowBlur = 8;

                ctx.beginPath();
                ctx.moveTo(line.x, line.y);
                ctx.lineTo(
                    line.x + line.length * Math.cos(line.angle),
                    line.y + line.length * Math.sin(line.angle)
                );
                ctx.stroke();

                // mouvement dans la direction diagonale
                line.x += line.speed * Math.cos(line.angle);
                line.y += line.speed * Math.sin(line.angle);

                // supprime les lignes sorties de l’écran
                if (line.x > canvas.width + 100 || line.y > canvas.height + 100) {
                    lines.splice(i, 1);
                }
            });

            // probabilité de créer une nouvelle ligne
            if (Math.random() < 0.08) createLine();

            requestAnimationFrame(animate);
        }

        animate();
    });