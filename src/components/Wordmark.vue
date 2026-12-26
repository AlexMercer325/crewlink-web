<template>
  <a class="wordmark" href="#home" aria-label="CrewLink 首页">
    <span class="mark"><img src="/crewlink.jpg" alt="" width="64" height="64" /></span>
    CrewLink
  </a>
</template>

<style scoped>
.wordmark {
  display: inline-flex;
  align-items: center;
  flex: none;
  gap: .31em;
  color: #10121c;
  font: 800 clamp(23px,1.88vw,28px)/1 var(--latin);
  letter-spacing: -.055em;
}
.mark { width: 1.64em; height: 1.64em; display: grid; place-content: center; overflow: hidden; mix-blend-mode: multiply; }
img { width: 2.24em; height: auto; max-width: none; }
</style>
