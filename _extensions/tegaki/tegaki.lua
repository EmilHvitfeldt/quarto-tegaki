local function is_revealjs()
  return quarto.doc.is_format("revealjs")
end

local function add_tegaki_dependency(format)
  local script_file = format == "revealjs" and "tegaki-revealjs.js" or "tegaki-html.js"
  quarto.doc.add_html_dependency({
    name = "tegaki",
    version = "0.11.1",
    scripts = {
      { path = script_file, attribs = { type = "module" } }
    },
    resources = {
      "core-I9K3LqxK.mjs",
      "index.mjs",
      "caveat.mjs",
      "italianno.mjs",
      "parisienne.mjs",
      "tangerine.mjs",
      "caveat.ttf",
      "italianno.ttf",
      "parisienne.ttf",
      "tangerine.ttf",
    }
  })
end

local dependency_added = false

function Span(el)
  if not el.classes:includes("tegaki") then
    return nil
  end

  if not dependency_added then
    local format = is_revealjs() and "revealjs" or "html"
    add_tegaki_dependency(format)
    dependency_added = true
  end

  -- Build a div with data attributes for the JS to pick up
  local text = pandoc.utils.stringify(el)
  local font = el.attributes["font"] or el.attributes["data-font"] or ""
  local size = el.attributes["size"] or ""
  local duration = el.attributes["duration"] or ""

  local div = pandoc.RawInline("html",
    '<span class="tegaki-span' ..
    (el.classes:includes("fragment") and " fragment" or "") ..
    '"' ..
    ' data-tegaki-text="' .. text:gsub('"', '&quot;') .. '"' ..
    (font ~= "" and (' data-tegaki-font="' .. font .. '"') or "") ..
    (size ~= "" and (' data-tegaki-size="' .. size .. '"') or "") ..
    (duration ~= "" and (' data-tegaki-duration="' .. duration .. '"') or "") ..
    '></span>'
  )

  return div
end
