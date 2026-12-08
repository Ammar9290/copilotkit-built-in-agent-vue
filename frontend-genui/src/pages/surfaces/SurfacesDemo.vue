<!--
  ADDED (harness): Surfaces, assembled from the page's Vue snippets (as the React and Angular harnesses do):
  - Providers.vue is "When a component fails";
  - FeaturedProducts.vue is "Add a page target" (and "Limit the components");
  - the sidebar-notes target is "Scroll to the surface" (:auto-scroll="false");
  - ProductRecommendations.vue is "One target for each item";
  - surfaces.css is the sticky-header scroll-margin-top rule.
  Harness-only: the product picker, the headings, and the page + chat layout.
-->
<script setup lang="ts">
import { computed, ref } from "vue";
import { CopilotChat } from "@copilotkit/vue/v2";
import { GenerativeUISurface } from "@copilotkit/vue/v2/generative-ui";
import { PRODUCTS } from "../../subpages/stand-ins";
import Providers from "./Providers.vue";
import FeaturedProducts from "./components/FeaturedProducts.vue";
import ProductRecommendations from "./components/ProductRecommendations.vue";
import "./surfaces.css";

const products = PRODUCTS;
const productId = ref(PRODUCTS[0].id);
const product = computed(() => PRODUCTS.find((p) => p.id === productId.value) ?? PRODUCTS[0]);
</script>

<template>
  <Providers>
    <div class="harness-split" style="height: 100%">
      <div class="harness-page">
        <section>
          <h2>Featured Products: target <code>featured</code></h2>
          <FeaturedProducts :products="products" />
        </section>
        <section>
          <h2>Product page: target <code>recommendations-{{ product.id }}</code></h2>
          <div class="harness-buttons">
            <button
              v-for="p in products"
              :key="p.id"
              type="button"
              :class="{ active: p.id === product.id }"
              @click="productId = p.id"
            >
              {{ p.name }}
            </button>
          </div>
          <p>Viewing <strong>{{ product.name }}</strong> ({{ "$" + product.price }})</p>
          <ProductRecommendations :product="product" />
        </section>
        <section>
          <h2>Notes: target <code>sidebar-notes</code> (no auto-scroll)</h2>
          <GenerativeUISurface id="sidebar-notes" :auto-scroll="false" />
        </section>
      </div>
      <div class="harness-chat"><CopilotChat /></div>
    </div>
  </Providers>
</template>
