// Only static, local examples are registered here and in the other feed scripts.
window.velaFeeds = {};
window.velaFeeds.instagram = ({ icon, pic }) => {
  const people = [
    ['person7', 'Your story', 'coast'], ['person4', 'milesout', 'coffee'],
    ['person1', 'lumi.jpg', 'alps'], ['person2', 'sol.on.film', 'surf'],
    ['person5', 'nicowalks', 'city'], ['person6', 'eli.b', 'nature'],
    ['person3', 'lenalikes', 'cafe'], ['person8', 'jo.milo', 'dog']
  ];
  const image = key => `<img alt="" src="${pic(key)}" loading="lazy">`;
  const open = (photo, title) => `data-story="${photo}" data-title="${title}"`;
  const status = (n, label) => `<div class="ig-status" data-off="${n}" hidden>${icon('check')}${label} hidden</div>`;
  const post = (n, place, caption, likes, comment, { suggested = false, photo = people[n][2] } = {}) => {
    const [avatar, name] = people[n];
    return `<article class="ig-post" data-hide="${suggested ? 2 : 3}">
      <div class="ig-author">
        <button ${open(avatar,name)} aria-label="Profile photo of ${name}">${image(avatar)}</button>
        <div><b>${name}</b><small>${suggested ? 'Suggested for you' : place}</small></div>
        ${suggested ? '<button data-like aria-pressed="false" class="ig-follow"><span>Follow</span><span>Following</span></button>' : '<span>· &nbsp;'+n+'h</span>'}
      </div>
      <button class="ig-photo" ${open(photo, caption)} aria-label="Open post by ${name}">${image(photo)}</button>
      <div class="ig-engage">
        <button data-like aria-pressed="false" class="ig-like" aria-label="Like post">${icon('heart')}${likes}</button>
        <button data-comments aria-label="See comments" aria-expanded="false">${icon('comment')}1</button>
        <button data-like aria-pressed="false" aria-label="Save post">${icon('bookmark')}</button>
      </div>
      <p><b>${name}</b> ${caption}</p>
      <p class="ig-comment" hidden><b>north.with.jules</b> ${comment}</p>
    </article>`;
  };
  const nav = (id, symbol, name) => `<button data-jump="ig-${id}" aria-label="${name}">${icon(symbol)}</button>`;
  const reels = [['surf','92.4K','Just one more wave'],['guitar','6,108','First take'],['dog','3.8M','Walkies?'],['city','328K','Dusk downtown']];
  return `<div class="ig-app">
    <div class="ig-top">
      <button data-jump="ig-story" aria-label="Instagram home">Instagram</button>
      ${nav('explore','compass','Explore')}${nav('reels','video','Reels')}${nav('activity','heart','Activity')}${nav('messages','send','Messages')}
    </div>
    <div class="ig-stories" id="ig-story" role="group" aria-label="Stories">
      ${people.map(([avatar, name, photo]) => `<button ${open(photo,name)} aria-label="View story · ${name}">
        <span>${image(avatar)}</span>${name}</button>`).join('')}
    </div>
    ${status(3, 'Home feed')}
    ${post(2, 'Lago di Braies, Italy', 'We rented a rowboat and lost track of time.', '1,426', 'I can almost hear the water.')}
    <section class="ig-group" id="ig-reels" data-hide="0">
      <strong>${icon('video')} Reels</strong>
      <div class="ig-reels">${reels.map(([photo, views, title])=>`<button ${open(photo,title)} aria-label="Open reel · ${title}">
        ${image(photo)}<span>${icon('play')}${views}</span></button>`).join('')}</div>
    </section>
    ${status(0, 'Reels')}
    ${post(5, 'Highlands', 'A little mist makes the hills look like velvet.', '9,305', 'Adding this trail to the list!', { suggested: true })}
    ${status(2, 'Suggested posts')}
    <section class="ig-group" id="ig-explore" data-hide="1">
      <strong>${icon('compass')} Explore</strong>
      <div class="ig-grid">${['flower','beach','coffee','cat','forest','food'].map(photo=>`<button ${open(photo,'Explore · #'+photo)} aria-label="Explore ${photo}">${image(photo)}</button>`).join('')}</div>
    </section>
    ${status(1, 'Explore')}
    ${post(6, 'The neighborhood', 'Found my new favorite coffee shop.', '372', 'Let’s go Saturday!')}
    ${post(7, 'At the park', 'Sent Milo to fetch a stick. He brought back a flower.', '841', 'A true romantic.')}
    ${post(3, 'Photo club', 'One camera, two lenses. Trying to pack light for once.', '253', 'Take the 35mm!', { photo: 'camera' })}
    ${post(4, 'Midtown', 'We missed the train and walked the last twenty blocks.', '589', 'I know that corner!')}
    ${post(1, 'Red Rock Canyon', 'The long way home was worth it.', '1,084', 'That light on the rocks!', { photo: 'road' })}
    <section class="ig-group" id="ig-messages">
      <strong>${icon('send')} Messages</strong>
      ${[[1, 'Coffee tomorrow?', 'coffee'],[7, 'Look who found a stick!', 'dog'],[3, 'The view from the pier', 'ocean']].map(([n,text,photo])=>`<button class="ig-row" ${open(photo,people[n][1]+' · '+text)}>
        ${image(people[n][0])}<span><b>${people[n][1]}</b><small>${text}</small></span>${image(photo)}</button>`).join('')}
    </section>
    <section class="ig-group" id="ig-activity">
      <strong>${icon('heart')} Activity</strong>
      <button ${open('coast','Your story')} class="ig-row">${image('person1')}<span><b>lumi.jpg</b> liked your story.</span>${image('coast')}</button>
    </section>
    <button class="ig-back" data-jump="ig-story">${icon('up')} Back to top</button>
  </div>`;
};
