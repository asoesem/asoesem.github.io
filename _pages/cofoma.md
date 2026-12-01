---
layout: default
title: Comisión de Fortalecimiento Matemático
description: Artículos y actividades de la Comisión de Fortalecimiento Matemático de la Asociación.
permalink: /cofoma/
---
{%- assign commission_posts = site.posts | where_exp: "post", "post.commissions contains 'cofoma'" -%}
<div class="container listing">
  {% include listing-header.html title=page.title description=page.description count=commission_posts.size %}
  {% include post-list.html posts=commission_posts %}
</div>
