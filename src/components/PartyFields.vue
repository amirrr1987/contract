<script setup lang="ts">
import type { Party } from '@/types/contract'

defineProps<{
  title: string
  model: Party
}>()
</script>

<template>
  <section class="section">
    <h2>{{ title }}</h2>
    <div class="grid">
      <div class="field">
        <label>نام و نام خانوادگی</label>
        <input v-model="model.fullName" autocomplete="name" />
      </div>
      <div class="field">
        <label>فرزند</label>
        <input v-model="model.fatherName" />
      </div>
      <div class="field">
        <label>کد ملی</label>
        <input v-model="model.nationalId" inputmode="numeric" maxlength="10" />
      </div>
      <div class="field span-2">
        <label>ساکن</label>
        <input v-model="model.residence" />
      </div>
    </div>
  </section>
</template>
