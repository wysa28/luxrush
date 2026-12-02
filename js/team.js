/* ===== L'équipe : modifie ce tableau pour vous présenter =====
   prenom  : affiché en titre, les initiales servent d'avatar
   role    : ton rôle dans le projet
   phrase  : une phrase qui te ressemble
   stat    : une statistique fun
   couleur : couleur de fond de l'avatar (facultatif)            */
const TEAM = [
  { prenom: 'Lucas', role: 'Manager', phrase: 'Je garde le cap et l’équipe soudée.', stat: 'Leadership : 99', couleur: '#d32f2f' },
  { prenom: 'Giuseppe', role: 'Production locale', phrase: 'Je fais naître nos cartes ici, au Luxembourg.', stat: 'Savoir-faire : 99', couleur: '#2f7de1' },
  { prenom: 'Yacine', role: 'Marketing', phrase: 'Je fais connaître LuxRush aux quatre coins du pays.', stat: 'Charisme : 99', couleur: '#8e44ad' },
  { prenom: 'Omar', role: 'Finances', phrase: 'Je veille à ce que chaque centime compte.', stat: 'Précision : 99', couleur: '#f39c12' },
];

window.LR = window.LR || {};
LR.team = {
  render(list = TEAM) {
    const initials = (name) => name.split(/\s+/).map((w) => w[0]).join('').slice(0, 2).toUpperCase();
    document.getElementById('team-list').innerHTML = list.map((p) => `
      <li class="trainer">
        <div class="trainer-top">
          <span class="avatar" style="--av:${LR.esc(p.couleur || '')}" aria-hidden="true">${LR.esc(initials(p.prenom))}</span>
          <div><b>${LR.esc(p.prenom)}</b><span>${LR.esc(p.role)}</span></div>
        </div>
        <div class="trainer-body">
          <p>« ${LR.esc(p.phrase)} »</p>
          <p class="trainer-stat">${LR.esc(p.stat)}</p>
        </div>
      </li>`).join('');
  },
};
