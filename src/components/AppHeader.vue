<template>
  <header
    class="app-header sticky top-0 z-10 flex items-center justify-between gap-4 bg-[#1e3a4c]/95 px-5 py-3.5 text-stone-50 backdrop-blur"
  >
    <RouterLink class="flex flex-col no-underline" to="/">
      <strong class="text-[1.05rem]">مبایعه‌نامه</strong>
      <span class="text-xs opacity-80">ثبت و مشاهده قرارداد خودرو</span>
    </RouterLink>
    <nav class="flex gap-2">
      <RouterLink
        class="inline-flex min-h-10 items-center rounded-[10px] border border-stone-50/30 px-4 text-stone-50 no-underline"
        to="/"
      >
        فهرست
      </RouterLink>
      <RouterLink
        class="inline-flex min-h-10 items-center rounded-[10px] bg-white px-4 text-[#1e3a4c] no-underline"
        to="/new"
      >
        مبایعه‌نامه جدید
      </RouterLink>
    </nav>
  </header>
</template>
