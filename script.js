const STORAGE_KEYS = {
  schoolName: "campus-meal-school-name",
  preferences: "campus-meal-preferences",
};

const menuBlueprints = [
  {
    dayOffset: 0,
    title: "숯불간장치킨 덮밥",
    mealTime: "오늘 점심",
    category: "한식 라인",
    description: "달콤짭짤한 숯불간장치킨에 구운 대파와 반숙계란을 올린 든든한 한 그릇입니다.",
    items: ["숯불간장치킨 덮밥", "얼갈이된장국", "양배추 샐러드", "요거트 푸딩"],
    image:
      "linear-gradient(160deg, rgba(61, 30, 7, 0.16), rgba(61, 30, 7, 0.06)), url('https://images.unsplash.com/photo-1512058564366-18510be2db19?auto=format&fit=crop&w=900&q=80')",
  },
  {
    dayOffset: 1,
    title: "로제파스타 & 치킨텐더",
    mealTime: "내일 점심",
    category: "양식 라인",
    description: "부드러운 로제소스 파스타와 바삭한 텐더, 상큼한 피클 조합으로 준비된 인기 메뉴입니다.",
    items: ["로제파스타", "치킨텐더", "갈릭브레드", "오이피클", "자몽에이드"],
    image:
      "linear-gradient(160deg, rgba(84, 22, 14, 0.18), rgba(84, 22, 14, 0.05)), url('https://images.unsplash.com/photo-1621996346565-e3dbc646d9a9?auto=format&fit=crop&w=900&q=80')",
  },
  {
    dayOffset: 2,
    title: "소고기 미역국 정식",
    mealTime: "수요일 점심",
    category: "정식 코너",
    description: "진하게 우린 미역국과 고소한 두부부침, 따끈한 밥이 함께 나오는 편안한 한 끼입니다.",
    items: ["소고기 미역국", "두부부침", "멸치볶음", "배추김치"],
    image:
      "linear-gradient(160deg, rgba(17, 49, 34, 0.18), rgba(17, 49, 34, 0.06)), url('https://images.unsplash.com/photo-1498654896293-37aacf113fd9?auto=format&fit=crop&w=900&q=80')",
  },
  {
    dayOffset: 3,
    title: "매콤제육 쌈밥",
    mealTime: "목요일 점심",
    category: "인기 한식",
    description: "불향이 살아 있는 제육볶음과 쌈채소, 쌈장으로 구성된 학생 선호 메뉴입니다.",
    items: ["제육볶음", "상추쌈", "쌈장", "콩나물국", "감자채볶음"],
    image:
      "linear-gradient(160deg, rgba(88, 25, 18, 0.16), rgba(88, 25, 18, 0.06)), url('https://images.unsplash.com/photo-1555939594-58d7cb561ad1?auto=format&fit=crop&w=900&q=80')",
  },
  {
    dayOffset: 4,
    title: "연어포케 볼",
    mealTime: "금요일 점심",
    category: "라이트 코너",
    description: "상큼한 유자 간장드레싱과 연어, 아보카도, 채소가 어우러진 포케 스타일 메뉴입니다.",
    items: ["연어포케 볼", "미소장국", "계절과일", "옥수수샐러드"],
    image:
      "linear-gradient(160deg, rgba(20, 73, 76, 0.18), rgba(20, 73, 76, 0.05)), url('https://images.unsplash.com/photo-1547592180-85f173990554?auto=format&fit=crop&w=900&q=80')",
  },
];

const menus = menuBlueprints.map((menu) => ({
  ...menu,
  id: formatDateKey(addDays(createLocalDate(), menu.dayOffset)),
}));

const defaultPreferences = menus.reduce((accumulator, menu, index) => {
  accumulator[menu.id] = {
    likes: [12, 9, 6, 11, 8][index] || 0,
    isLiked: false,
    rating: 0,
  };
  return accumulator;
}, {});

const state = {
  selectedView: "today",
  schoolName: "",
  preferences: loadPreferences(),
};

const elements = {
  schoolForm: document.querySelector("#school-form"),
  schoolNameInput: document.querySelector("#school-name"),
  schoolStatus: document.querySelector("#school-status"),
  currentDateLabel: document.querySelector("#current-date-label"),
  viewTitle: document.querySelector("#view-title"),
  todayButton: document.querySelector("#today-button"),
  tomorrowButton: document.querySelector("#tomorrow-button"),
  menuPhoto: document.querySelector("#menu-photo"),
  mealTime: document.querySelector("#meal-time"),
  menuCategory: document.querySelector("#menu-category"),
  menuTitle: document.querySelector("#menu-title"),
  menuDescription: document.querySelector("#menu-description"),
  menuList: document.querySelector("#menu-list"),
  likeButton: document.querySelector("#like-button"),
  likeCount: document.querySelector("#like-count"),
  starRating: document.querySelector("#star-rating"),
  topList: document.querySelector("#top-list"),
  favoritesList: document.querySelector("#favorites-list"),
  favoriteTemplate: document.querySelector("#favorite-item-template"),
};

init();

function init() {
  state.schoolName = localStorage.getItem(STORAGE_KEYS.schoolName) || "";
  elements.schoolNameInput.value = state.schoolName;
  updateSchoolStatus();
  bindEvents();
  render();
}

function loadPreferences() {
  try {
    const stored = JSON.parse(localStorage.getItem(STORAGE_KEYS.preferences) || "{}");
    return mergePreferences(stored);
  } catch {
    return structuredClone(defaultPreferences);
  }
}

function mergePreferences(stored) {
  const merged = structuredClone(defaultPreferences);
  menus.forEach((menu) => {
    if (!stored[menu.id]) {
      return;
    }

    merged[menu.id] = {
      likes: Number(stored[menu.id].likes) || merged[menu.id].likes,
      isLiked: Boolean(stored[menu.id].isLiked),
      rating: Number(stored[menu.id].rating) || 0,
    };
  });
  return merged;
}

function bindEvents() {
  elements.schoolForm.addEventListener("submit", (event) => {
    event.preventDefault();
    state.schoolName = elements.schoolNameInput.value.trim();
    localStorage.setItem(STORAGE_KEYS.schoolName, state.schoolName);
    updateSchoolStatus();
  });

  elements.todayButton.addEventListener("click", () => {
    state.selectedView = "today";
    render();
  });

  elements.tomorrowButton.addEventListener("click", () => {
    state.selectedView = "tomorrow";
    render();
  });

  elements.likeButton.addEventListener("click", () => {
    const menu = getSelectedMenu();
    const preference = state.preferences[menu.id];
    preference.isLiked = !preference.isLiked;
    preference.likes += preference.isLiked ? 1 : -1;
    savePreferences();
    render();
  });
}

function render() {
  const menu = getSelectedMenu();
  const preference = state.preferences[menu.id];

  elements.currentDateLabel.textContent = `${formatDateLabel(menu.id)} 기준`;
  elements.viewTitle.textContent = state.selectedView === "today" ? "오늘의 학식" : "내일의 학식";
  elements.todayButton.classList.toggle("is-active", state.selectedView === "today");
  elements.tomorrowButton.classList.toggle("is-active", state.selectedView === "tomorrow");

  elements.menuPhoto.style.backgroundImage = menu.image;
  elements.mealTime.textContent = menu.mealTime;
  elements.menuCategory.textContent = menu.category;
  elements.menuTitle.textContent = menu.title;
  elements.menuDescription.textContent = menu.description;
  elements.likeCount.textContent = preference.likes;
  elements.likeButton.classList.toggle("is-liked", preference.isLiked);
  elements.likeButton.setAttribute("aria-pressed", String(preference.isLiked));

  renderMenuItems(menu.items);
  renderStars(menu.id, preference.rating);
  renderTopMenus();
  renderFavorites();
}

function renderMenuItems(items) {
  elements.menuList.innerHTML = "";
  items.forEach((item) => {
    const listItem = document.createElement("li");
    listItem.textContent = item;
    elements.menuList.appendChild(listItem);
  });
}

function renderStars(menuId, selectedRating) {
  elements.starRating.innerHTML = "";

  for (let rating = 1; rating <= 5; rating += 1) {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "star-button";
    button.textContent = `${"★".repeat(rating)} ${rating}점`;
    button.classList.toggle("is-selected", selectedRating === rating);
    button.addEventListener("click", () => {
      state.preferences[menuId].rating = rating;
      savePreferences();
      render();
    });
    elements.starRating.appendChild(button);
  }
}

function renderTopMenus() {
  const rankedMenus = [...menus]
    .sort((first, second) => {
      const firstScore = calculateMenuScore(state.preferences[first.id]);
      const secondScore = calculateMenuScore(state.preferences[second.id]);
      return secondScore - firstScore;
    })
    .slice(0, 3);

  elements.topList.innerHTML = "";
  rankedMenus.forEach((menu, index) => {
    const listItem = document.createElement("li");
    const score = calculateMenuScore(state.preferences[menu.id]);
    listItem.innerHTML = `
      <span class="rank-badge">${index + 1}</span>
      <div class="top-item-copy">
        <strong>${menu.title}</strong>
        <p>${menu.category}</p>
      </div>
      <span class="top-score">❤ ${state.preferences[menu.id].likes} · ★ ${score.toFixed(1)}</span>
    `;
    elements.topList.appendChild(listItem);
  });
}

function renderFavorites() {
  const favorites = menus.filter((menu) => {
    const preference = state.preferences[menu.id];
    return preference.isLiked || preference.rating >= 4;
  });

  elements.favoritesList.innerHTML = "";

  if (favorites.length === 0) {
    const empty = document.createElement("p");
    empty.className = "favorites-empty";
    empty.textContent = "아직 저장된 취향이 없어요. 마음에 드는 메뉴에 좋아요를 누르거나 4점 이상을 남겨보세요.";
    elements.favoritesList.appendChild(empty);
    return;
  }

  favorites.forEach((menu) => {
    const preference = state.preferences[menu.id];
    const fragment = elements.favoriteTemplate.content.cloneNode(true);
    const card = fragment.querySelector(".favorite-item");
    const thumb = fragment.querySelector(".favorite-thumb");
    const title = fragment.querySelector("strong");
    const copy = fragment.querySelector("p");

    thumb.style.backgroundImage = menu.image;
    title.textContent = menu.title;
    copy.textContent = `${formatDateLabel(menu.id)} · ❤ ${preference.likes} · ★ ${preference.rating || "미평가"}`;
    card.dataset.menuId = menu.id;
    elements.favoritesList.appendChild(fragment);
  });
}

function getSelectedMenu() {
  return state.selectedView === "today" ? menus[0] : menus[1];
}

function calculateMenuScore(preference) {
  return preference.likes + preference.rating * 1.7;
}

function updateSchoolStatus() {
  if (!state.schoolName) {
    elements.schoolStatus.textContent = "학교 이름을 저장하면 다음 방문에도 유지됩니다.";
    return;
  }

  elements.schoolStatus.textContent = `${state.schoolName} 학식 기준으로 맞춤 보기 준비 완료`;
}

function savePreferences() {
  localStorage.setItem(STORAGE_KEYS.preferences, JSON.stringify(state.preferences));
}

function formatDateLabel(dateString) {
  const date = parseDateKey(dateString);
  return new Intl.DateTimeFormat("ko-KR", {
    month: "long",
    day: "numeric",
    weekday: "short",
  }).format(date);
}

function createLocalDate() {
  const now = new Date();
  return new Date(now.getFullYear(), now.getMonth(), now.getDate());
}

function addDays(date, amount) {
  const nextDate = new Date(date);
  nextDate.setDate(nextDate.getDate() + amount);
  return nextDate;
}

function formatDateKey(date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function parseDateKey(dateString) {
  const [year, month, day] = dateString.split("-").map(Number);
  return new Date(year, month - 1, day);
}
