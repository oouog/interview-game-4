let teams = [];

let currentTeam = 0;

let timerId = null;

let remaining = 300;


// ==========================
// 설정 화면
// ==========================

function createPlayerInputs() {

  const teamCount =
    Number(
      document.getElementById("teamCount").value
    );

  const container =
    document.getElementById("teamInputs");

  container.innerHTML = "";


  if (
    !teamCount ||
    teamCount < 1 ||
    teamCount > 10
  ) {

    return;

  }


  for (
    let i = 0;
    i < teamCount;
    i++
  ) {

    container.innerHTML += `

      <div class="team-input-row">

        <label>
          ${i + 1}팀
        </label>

        <div>

          <input
            type="number"
            id="team-${i}-count"
            min="1"
            max="30"
            placeholder="인원"
          >

          <span>명</span>

        </div>

      </div>

    `;

  }

}


// ==========================
// 게임 시작
// ==========================

function startGame() {

  const teamCount =
    Number(
      document.getElementById("teamCount").value
    );


  if (
    !teamCount ||
    teamCount < 1 ||
    teamCount > 10
  ) {

    alert(
      "팀 수는 1~10팀 사이로 입력해주세요."
    );

    return;

  }


  const newTeams = [];


  for (
    let i = 0;
    i < teamCount;
    i++
  ) {

    const count =
      Number(
        document.getElementById(
          `team-${i}-count`
        ).value
      );


    if (
      !count ||
      count < 1 ||
      count > 30
    ) {

      alert(
        `${i + 1}팀의 인원수를 1~30명 사이로 입력해주세요.`
      );

      return;

    }


    const players =
      Array.from(
        { length: count },
        (_, playerIndex) => ({

          name:
            `${playerIndex + 1}번 면접자`,

          score: 100,

          wordPenaltyCount: 0,

          actionPenaltyCount: 0

        })
      );


    newTeams.push(players);

  }


  teams = newTeams;

  currentTeam = 0;


  document
    .getElementById("setupScreen")
    .classList
    .add("hidden");


  document
    .getElementById("resultScreen")
    .classList
    .add("hidden");


  document
    .getElementById("gameScreen")
    .classList
    .remove("hidden");


  setupTeamSelect();


  clearInterval(timerId);

  remaining = 300;


  document
    .getElementById("timer")
    .textContent =
    "05:00";


  render();


  document
    .getElementById("message")
    .textContent =
    "현재 1조입니다. 게임을 시작하세요.";

}


// ==========================
// 팀 선택 메뉴
// ==========================

function setupTeamSelect() {

  const select =
    document.getElementById("teamSelect");


  select.innerHTML =
    teams
      .map(
        (_, index) =>
          `<option value="${index}">
            ${index + 1}조
          </option>`
      )
      .join("");


  select.value = "0";


  updateTeamDescription();

}


// ==========================
// 화면 표시
// ==========================

function render() {

  const players =
    document.getElementById("players");


  players.innerHTML =
    teams[currentTeam]
      .map(
        (player, index) => `

          <div class="card">

            <div class="name">
              ${player.name}
            </div>


            <div
              class="score"
              id="score-${index}"
            >
              ${player.score}
            </div>


            <div class="btns">

              <button
                class="word"
                onclick="
                  penalty(
                    ${index},
                    10,
                    '금칙어'
                  )
                "
              >
                🟢 금칙어 -10
              </button>


              <button
                class="action"
                onclick="
                  penalty(
                    ${index},
                    5,
                    '금칙행동'
                  )
                "
              >
                🔴 금칙행동 -5
              </button>

            </div>


            <div class="undo-btns">

              <button
                class="undo-word"
                onclick="
                  undoPenalty(
                    ${index},
                    '금칙어'
                  )
                "
              >
                ↩ 금칙어 취소
              </button>


              <button
                class="undo-action"
                onclick="
                  undoPenalty(
                    ${index},
                    '금칙행동'
                  )
                "
              >
                ↩ 금칙행동 취소
              </button>

            </div>

          </div>

        `
      )
      .join("");


  updateTotal();

  renderRanking();

  updateTeamDescription();

}


// ==========================
// 감점
// ==========================

function penalty(
  index,
  amount,
  type
) {

  const player =
    teams[currentTeam][index];


  player.score =
    Math.max(
      0,
      player.score - amount
    );


  if (
    type === "금칙어"
  ) {

    player.wordPenaltyCount++;

  }


  if (
    type === "금칙행동"
  ) {

    player.actionPenaltyCount++;

  }


  document
    .getElementById(
      `score-${index}`
    )
    .textContent =
    player.score;


  document
    .getElementById("message")
    .textContent =
    `🔔 ${
      currentTeam + 1
    }조 ${
      player.name
    } — ${
      type
    } ${
      amount
    }점 감점 / 현재 ${
      player.score
    }점`;


  beep(
    type === "금칙어"
  );


  updateTotal();

  renderRanking();

}


// ==========================
// 감점 취소
// ==========================

function undoPenalty(
  index,
  type
) {

  const player =
    teams[currentTeam][index];


  let amount = 0;


  if (
    type === "금칙어"
  ) {

    if (
      player.wordPenaltyCount <= 0
    ) {

      document
        .getElementById("message")
        .textContent =
        `${player.name}에게 취소할 금칙어 감점이 없습니다.`;

      return;

    }


    amount = 10;

    player.wordPenaltyCount--;

  }


  if (
    type === "금칙행동"
  ) {

    if (
      player.actionPenaltyCount <= 0
    ) {

      document
        .getElementById("message")
        .textContent =
        `${player.name}에게 취소할 금칙행동 감점이 없습니다.`;

      return;

    }


    amount = 5;

    player.actionPenaltyCount--;

  }


  player.score =
    Math.min(
      100,
      player.score + amount
    );


  document
    .getElementById(
      `score-${index}`
    )
    .textContent =
    player.score;


  document
    .getElementById("message")
    .textContent =
    `↩ ${
      currentTeam + 1
    }조 ${
      player.name
    } — ${
      type
    } ${
      amount
    }점 감점을 취소했습니다. / 현재 ${
      player.score
    }점`;


  updateTotal();

  renderRanking();

}


// ==========================
// 팀 평균 점수
// ==========================

function getTeamAverage(team) {

  if (
    !team ||
    team.length === 0
  ) {

    return 0;

  }


  const total =
    team.reduce(
      (sum, player) =>
        sum + player.score,
      0
    );


  return total / team.length;

}


// ==========================
// 현재 팀 평균 표시
// ==========================

function updateTotal() {

  const average =
    getTeamAverage(
      teams[currentTeam]
    );


  document
    .getElementById("teamTotal")
    .textContent =
    Number(
      average.toFixed(1)
    );

}


// ==========================
// 현재 팀 인원 표시
// ==========================

function updateTeamDescription() {

  const description =
    document.getElementById(
      "teamDescription"
    );


  if (
    !teams.length
  ) {

    return;

  }


  description.textContent =
    `현재 조 ${teams[currentTeam].length}명`;

}


// ==========================
// 순위 데이터
// ==========================

function getRanking() {

  return teams
    .map(
      (team, index) => ({

        team: index,

        average:
          getTeamAverage(team)

      })
    )
    .sort(
      (a, b) =>
        b.average - a.average
    );

}


// ==========================
// 실시간 순위
// ==========================

function renderRanking() {

  const ranking =
    getRanking();


  document
    .getElementById("ranking")
    .innerHTML =

    ranking
      .map(
        (team, rank) => `

          <div class="rank">

            <span>

              ${rank + 1}위
              ${team.team + 1}조

              ${
                rank === 0
                  ? "🏆"
                  : ""
              }

            </span>


            <span>

              ${
                Number(
                  team.average.toFixed(1)
                )
              }점

            </span>

          </div>

        `
      )
      .join("");

}


// ==========================
// 조 변경
// ==========================

function switchTeam() {

  currentTeam =
    Number(
      document
        .getElementById(
          "teamSelect"
        )
        .value
    );


  clearInterval(timerId);


  remaining = 300;


  document
    .getElementById("timer")
    .textContent =
    "05:00";


  document
    .getElementById("message")
    .textContent =
    `현재 ${
      currentTeam + 1
    }조입니다.`;


  render();

}


// ==========================
// 현재 조 저장
// ==========================

function saveTeam() {

  const average =
    getTeamAverage(
      teams[currentTeam]
    );


  document
    .getElementById("message")
    .textContent =
    `✅ ${
      currentTeam + 1
    }조 점수 ${
      Number(
        average.toFixed(1)
      )
    }점이 저장되었습니다.`;


  renderRanking();

}


// ==========================
// 현재 조 초기화
// ==========================

function resetCurrent() {

  const confirmed =
    confirm(
      `${currentTeam + 1}조의 점수를 모두 100점으로 초기화할까요?`
    );


  if (!confirmed) {

    return;

  }


  teams[currentTeam]
    .forEach(
      player => {

        player.score = 100;

        player.wordPenaltyCount = 0;

        player.actionPenaltyCount = 0;

      }
    );


  render();


  document
    .getElementById("message")
    .textContent =
    `${
      currentTeam + 1
    }조 점수를 초기화했습니다.`;

}


// ==========================
// 전체 초기화
// ==========================

function resetAll() {

  const confirmed =
    confirm(
      "모든 팀의 점수를 100점으로 초기화할까요?"
    );


  if (!confirmed) {

    return;

  }


  teams.forEach(
    team =>
      team.forEach(
        player => {

          player.score = 100;

          player.wordPenaltyCount = 0;

          player.actionPenaltyCount = 0;

        }
      )
  );


  currentTeam = 0;


  document
    .getElementById(
      "teamSelect"
    )
    .value = "0";


  clearInterval(timerId);


  remaining = 300;


  document
    .getElementById("timer")
    .textContent =
    "05:00";


  render();


  document
    .getElementById("message")
    .textContent =
    "전체 점수를 초기화했습니다.";

}


// ==========================
// 설정 화면으로 돌아가기
// ==========================

function goToSettings() {

  const confirmed =
    confirm(
      "게임 설정으로 돌아가면 현재 점수가 초기화됩니다.\n\n설정 화면으로 돌아가시겠습니까?"
    );


  if (!confirmed) {

    return;

  }


  clearInterval(timerId);

  timerId = null;

  remaining = 300;


  document
    .getElementById("gameScreen")
    .classList
    .add("hidden");


  document
    .getElementById("resultScreen")
    .classList
    .add("hidden");


  document
    .getElementById("setupScreen")
    .classList
    .remove("hidden");


  document
    .getElementById("teamCount")
    .value =
    teams.length;


  createPlayerInputs();


  teams.forEach(
    (team, index) => {

      const input =
        document.getElementById(
          `team-${index}-count`
        );


      if (input) {

        input.value =
          team.length;

      }

    }
  );

}


// ==========================
// 5분 타이머
// ==========================

function startTimer() {

  clearInterval(timerId);


  remaining = 300;


  document
    .getElementById("timer")
    .textContent =
    "05:00";


  timerId =
    setInterval(
      () => {

        remaining--;


        const minutes =
          Math.floor(
            remaining / 60
          );


        const seconds =
          remaining % 60;


        document
          .getElementById(
            "timer"
          )
          .textContent =

          `${
            String(minutes)
              .padStart(2, "0")
          }:${
            String(seconds)
              .padStart(2, "0")
          }`;


        if (
          remaining <= 0
        ) {

          clearInterval(timerId);


          document
            .getElementById(
              "message"
            )
            .textContent =
            `⏰ ${
              currentTeam + 1
            }조 5분 종료!`;


          beep(false);

        }

      },
      1000
    );

}


// ==========================
// 활동 종료
// ==========================

function finishGame() {

  const confirmed =
    confirm(
      "활동을 종료하고 최종 결과를 확인하시겠습니까?"
    );


  if (!confirmed) {

    return;

  }


  clearInterval(timerId);

  timerId = null;


  const ranking =
    getRanking();


  if (
    ranking.length === 0
  ) {

    return;

  }


  // 최고 점수
  const highestScore =
    ranking[0].average;


  // 최고 점수와 같은 모든 팀
  const winners =
    ranking.filter(
      team =>
        Math.abs(
          team.average -
          highestScore
        ) < 0.0001
    );


  // 게임 화면 숨기기

  document
    .getElementById("gameScreen")
    .classList
    .add("hidden");


  // 결과 화면 보이기

  document
    .getElementById("resultScreen")
    .classList
    .remove("hidden");


  // ==========================
  // 우승 팀
  // ==========================

  document
    .getElementById("winnerLabel")
    .textContent =
    winners.length > 1
      ? "🏆 최종 공동 우승 팀"
      : "🥇 최종 우승 팀";


  document
    .getElementById("winnerTeam")
    .textContent =
    winners
      .map(
        winner =>
          `${winner.team + 1}조`
      )
      .join(" · ");


  document
    .getElementById("winnerScore")
    .textContent =
    `${Number(
      highestScore.toFixed(1)
    )}점`;


  document
    .getElementById("winnerMessage")
    .textContent =
    winners.length > 1
      ? "축하합니다! 공동 우승입니다! 🎉"
      : "축하합니다! 🎉";


  // ==========================
  // 최종 순위
  // ==========================

  let currentRank = 1;


  document
    .getElementById("finalRanking")
    .innerHTML =

    ranking
      .map(
        (team, index) => {

          let rank;


          // 첫 번째 팀
          if (
            index === 0
          ) {

            rank = 1;

          }

          // 앞 팀과 같은 점수
          else if (
            Math.abs(
              team.average -
              ranking[index - 1].average
            ) < 0.0001
          ) {

            rank = currentRank;

          }

          // 점수가 다른 경우
          else {

            rank = index + 1;

          }


          currentRank = rank;


          let medal;


          if (
            rank === 1
          ) {

            medal = "🥇";

          } else if (
            rank === 2
          ) {

            medal = "🥈";

          } else if (
            rank === 3
          ) {

            medal = "🥉";

          } else {

            medal = `${rank}위`;

          }


          return `

            <div
              class="final-rank ${
                rank === 1
                  ? "first"
                  : ""
              }"
            >

              <span>

                ${medal}

                ${team.team + 1}조

              </span>


              <span>

                ${
                  Number(
                    team.average.toFixed(1)
                  )
                }점

              </span>

            </div>

          `;

        }
      )
      .join("");

}


// ==========================
// 같은 구성으로 다시 시작
// ==========================

function restartSameGame() {

  teams.forEach(
    team =>
      team.forEach(
        player => {

          player.score = 100;

          player.wordPenaltyCount = 0;

          player.actionPenaltyCount = 0;

        }
      )
  );


  currentTeam = 0;


  clearInterval(timerId);


  remaining = 300;


  document
    .getElementById("timer")
    .textContent =
    "05:00";


  document
    .getElementById("resultScreen")
    .classList
    .add("hidden");


  document
    .getElementById("gameScreen")
    .classList
    .remove("hidden");


  setupTeamSelect();

  render();


  document
    .getElementById("message")
    .textContent =
    "새로운 게임을 시작합니다. 현재 1조입니다.";

}


// ==========================
// 새로운 게임 설정
// ==========================

function goToSettingsFromResult() {

  clearInterval(timerId);


  remaining = 300;


  document
    .getElementById("resultScreen")
    .classList
    .add("hidden");


  document
    .getElementById("gameScreen")
    .classList
    .add("hidden");


  document
    .getElementById("setupScreen")
    .classList
    .remove("hidden");


  document
    .getElementById("teamCount")
    .value =
    teams.length;


  createPlayerInputs();


  teams.forEach(
    (team, index) => {

      const input =
        document.getElementById(
          `team-${index}-count`
        );


      if (input) {

        input.value =
          team.length;

      }

    }
  );

}


// ==========================
// 효과음
// ==========================

function beep(isGreen) {

  const AudioContext =
    window.AudioContext ||
    window.webkitAudioContext;


  if (
    !AudioContext
  ) {

    return;

  }


  const context =
    new AudioContext();


  const oscillator =
    context.createOscillator();


  const gain =
    context.createGain();


  oscillator
    .frequency
    .value =
    isGreen
      ? 880
      : 440;


  gain.gain.value =
    0.08;


  oscillator.connect(gain);

  gain.connect(
    context.destination
  );


  oscillator.start();


  oscillator.stop(
    context.currentTime + 0.13
  );

}


// ==========================
// 처음 화면
// ==========================

createPlayerInputs();