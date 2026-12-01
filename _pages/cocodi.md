---
layout: default
title: Comisión de Divulgación y Comunicación
description: Artículos y actividades de la Comisión de Divulgación y Comunicación de la Asociación.
permalink: /cocodi/
---
{%- assign commission_posts = site.posts | where_exp: "post", "post.commissions contains 'cocodi'" -%}
<div class="container listing">
  {% include listing-header.html title=page.title description=page.description count=commission_posts.size %}
  {% include post-list.html posts=commission_posts %}
</div>
