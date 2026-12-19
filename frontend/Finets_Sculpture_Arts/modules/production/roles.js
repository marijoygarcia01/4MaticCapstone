function rolesCard(mine = '') {
  return `<div class="card">
    <div class="card-header">
      <div>
        <h3>Roles and responsibilities</h3>
        <div class="subtitle">
          Who does what, from the first inquiry to the delivery
        </div>
      </div>
    </div>
    <div class="roles">
      ${STUDIO_ROLES.map(
        (r) => `<div class="role ${r.name === mine ? 'mine' : ''}">
        <div class="icon-badge ${r.name === mine ? 'g' : ''}">${icon(r.icon, 15)}</div>
        <div>
          <b>${r.name}${r.name === mine ? ' · you' : ''}</b>
          <ul>${r.duties.map((d) => `<li>${d}</li>`).join('')}</ul>
        </div>
      </div>`,
      ).join('')}
    </div>
  </div>`;
}
