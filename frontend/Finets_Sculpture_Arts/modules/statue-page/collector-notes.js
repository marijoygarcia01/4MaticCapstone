function ReviewCard({ review }) {
  const [handle, country, stars, text, date] = review;
  return html`<div className="rv">
    <div className="row" style=${{ justifyContent: 'space-between' }}>
      <b>@${handle} <span className="subtag">${country}</span></b>
      <i>${starsText(stars)}</i>
    </div>
    <p>${text}</p>
    <small className="muted">${date}</small>
  </div>`;
}

function CollectorNotes({ id }) {
  const reviews = reviewsFor(id, SOLD_COUNT[id]);
  return html`<div className="revs">${reviews.map((r) => html`<${ReviewCard} key=${r[0]} review=${r} />`)}</div>`;
}

REACT_COMPONENTS.CollectorNotes = CollectorNotes;
