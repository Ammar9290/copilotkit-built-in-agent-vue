<script setup lang="ts">
/**
 * Threads Drawer: the doc's samples, one tab each. The doc puts
 * public-license-key on CopilotKitProvider; here the app-root provider
 * passes VITE_COPILOTKIT_PUBLIC_LICENSE_KEY (empty = unlicensed).
 */
import { ref } from "vue";
import { CopilotChat, CopilotChatConfigurationProvider, CopilotThreadsDrawer } from "@copilotkit/vue/v2";
import DemoFrame from "@/components/DemoFrame.vue";
import DemoTabs from "@/components/DemoTabs.vue";
import NewConversationButton from "@/demos/threads/NewConversationButton.vue";
import ControlledChat from "@/demos/threads/ControlledChat.vue";
import { PUBLIC_LICENSE_KEY } from "@/config";

const tab = ref("Drawer + chat");
</script>

<template>
  <DemoFrame
    parent-path="/threads/drawer"
    :subtitle="`agent support · license key ${PUBLIC_LICENSE_KEY ? 'set' : 'not set'}`"
  >
    <DemoTabs v-model="tab" :tabs="['Drawer + chat', 'Own New conversation button', 'Controlled thread id', 'Slots']">
      <!-- "Set up the Threads Drawer" -->
      <CopilotChatConfigurationProvider v-if="tab === 'Drawer + chat'" agent-id="support">
        <div style="display: flex; height: 100%">
          <CopilotThreadsDrawer />
          <CopilotChat />
        </div>
      </CopilotChatConfigurationProvider>

      <!-- "Add your own New conversation button" (App.vue with a toolbar button) -->
      <CopilotChatConfigurationProvider v-else-if="tab === 'Own New conversation button'" agent-id="support">
        <div style="display: flex; height: 100%">
          <CopilotThreadsDrawer />
          <main style="flex: 1; display: flex; flex-direction: column">
            <header class="own-button"><NewConversationButton /></header>
            <CopilotChat />
          </main>
        </div>
      </CopilotChatConfigurationProvider>

      <!-- "Control the thread id yourself" -->
      <div v-else-if="tab === 'Controlled thread id'" class="controlled flex h-full flex-col">
        <ControlledChat />
      </div>

      <!-- "Customization": a web-component slot and the Vue #row scoped slot -->
      <CopilotChatConfigurationProvider v-else agent-id="support">
        <div style="display: flex; height: 100%">
          <CopilotThreadsDrawer>
            <span slot="header">My conversations</span>
            <template #row="{ thread }">
              <strong>{{ thread.name ?? "New conversation" }}</strong>
            </template>
          </CopilotThreadsDrawer>
          <CopilotChat />
        </div>
      </CopilotChatConfigurationProvider>
    </DemoTabs>
  </DemoFrame>
</template>

<style scoped>
.own-button :deep(button),
.controlled :deep(> button) {
  margin: 0.5rem 1rem;
  border-radius: 0.5rem;
  border: 1px solid #cbd5e1;
  padding: 0.25rem 0.75rem;
  font-size: 0.875rem;
}
</style>
