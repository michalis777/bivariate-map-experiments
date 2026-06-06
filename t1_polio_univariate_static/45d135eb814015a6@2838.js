function _1(md){return(
md`# T1 Univariate Static`
)}

function _2(html,chart_univariate_var1,chart_univariate_var2,$0,submitSelect,message_mapClick){return(
html`<div style="display: flex; justify-content: space-around; align-items: start;">
  <div style="flex-basis: 60%;">
    <div>${chart_univariate_var1}</div>
    <div style="margin-top: 1em; font-size: 25px;">${chart_univariate_var2}</div> 
  </div>
  <div style="flex-basis: 40%;">
    <div>${$0}</div>
    <div style="margin-top: 1em;">${submitSelect}</div>
    <div style="margin-top: 1em; font-size: 25px;">${message_mapClick}</div>
  </div>
  <div style="height: 1200px;"></div>
</div>`
)}

function _3(md){return(
md`# Question Items`
)}

function _submitSelect(html,radios,submitted,var1_thresholds,var1_thresholds_computed,var2_thresholds,var2_thresholds_computed,date_filter,sendDataToServer,$0,$1)
{
  const button = html`<button disabled style="padding: 10px 10px; font-size: 20px;">Submit</button>`;
  
  $: if (radios === null || submitted) {
    button.disabled = true;
    button.onclick = null; // Remove the click handler when disabled
  } else {
    button.disabled = false;
    button.onclick = async (event) => { // Mark the function as async
      // Prepare the data to be sent
      let data = {
        "var1_thresholds": var1_thresholds,
        "var1_thresholds_computed":var1_thresholds_computed,
        "var2_thresholds": var2_thresholds,
        "var2_thresholds_computed":var2_thresholds_computed,
        "data_date":date_filter,
        "question": "t1_uniStatic",
        "topic": "POLIO",
        "answer": radios,
        "timestamp": new Date().toLocaleString("en-US", {timeZone: "America/Chicago"})
      };
        
      // Call the function to send data to your server
      await sendDataToServer(data);

      // Optionally, update UI or notify the user that data has been sent
      $0.value = "Answer submitted successfully. Please press F10 to continue"; // Update the message after data is sent
      // Update mutable state to indicate submission
      $1.value = true;

      // Disable the button after it is clicked
      button.disabled = true;
    };
  }
  return button;
}


function _serverUrl(){return(
'http://localhost:3000/data'
)}

function _sendDataToServer(serverUrl){return(
async function sendDataToServer(data) {
  try {
    const response = await fetch(serverUrl, {
      method: 'POST', // Use POST method
      headers: {
        'Content-Type': 'application/json', // Specify the request body format
      },
      body: JSON.stringify(data), // Convert the JavaScript object to a JSON string
    });

    if (response.ok) {
      const jsonResponse = await response.json();
      console.log("Data sent successfully", jsonResponse);
    } else {
      console.error("Failed to send data", response.statusText);
    }
  } catch (error) {
    console.error("Error sending data to server:", error);
  }
}
)}

function _submitted(){return(
false
)}

function _message_mapClick(){return(
" "
)}

function _mapSelectValue(){return(
null
)}

function _radios(html)
{
  // Define the options as an array of objects
  const options = [
    { value: "Vaccination Rate: 60.4% and Mortality Rate: 14.5", label: "Vaccination Rate: 60.4% and Mortality Rate: 14.5" },
    { value: "Vaccination Rate: 14.5% and Mortality Rate: 60.4", label: "Vaccination Rate: 14.5% and Mortality Rate: 60.4" },
    { value: "Vaccination Rate: 56.2% and Mortality Rate: 8.4", label: "Vaccination Rate: 56.2% and Mortality Rate: 8.4" },
    { value: "Vaccination Rate: 8.4% and Mortality Rate: 56.2", label: "Vaccination Rate: 8.4% and Mortality Rate: 56.2" }
  ];

  // Shuffle the options array
  for (let i = options.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [options[i], options[j]] = [options[j], options[i]];
  }

  // Create a container for the entire radio group
  const form = html`<form style="font-size: 25px; line-height: 1.5;">
    <fieldset>
      <legend style="margin-bottom: 1em;">What is the Mortality and Vaccination rate for Polio in Butler county, Kansas?</legend>
      ${options.map(option => html`
        <label style="display: block; margin-top: 0.5em;">
          <input type="radio" name="option" value="${option.value}" /> ${option.label}
        </label>
      `)}
    </fieldset>
  </form>`;

  // Return the value of the selected radio button
  form.oninput = event => {
    form.value = form.elements.option.value;
  };

  // Initialize the form value
  form.value = null;

  return form;
}


function _11(html){return(
html`
<style>
.selected {
  stroke: #cddc39;
  stroke-width: 8;
}
</style>
`
)}

function _12(html){return(
html`
<style>
  body {
    overflow: hidden;
  }
</style>
`
)}

function _13(md){return(
md`# Map & Legend functions`
)}

function _chart_univariate_var2(data,states,selectedState,topojson,us,redColorScheme,d3,var2_thresholds,var2_label,var2_tick_values)
{
  // Define the width and height of the map
  const mapWidth = 980;
const mapHeight = 350;

  const index = new Map(data.map(({ county, ...rest }) => [county, rest]));
  const selectedStateId = Array.from(states).find(([key, value]) => value.name === selectedState)?.[0];
  const filteredCounties = topojson.feature(us, us.objects.counties).features.filter(d => d.id.startsWith(selectedStateId));
  const selectedStateFeature = topojson.feature(us, us.objects.states).features.find(d => d.id === selectedStateId);
  
  // Define the color scale for var1
  const univariateColorScheme = redColorScheme; // Selecting 3 colors from the original scheme
  const colorScaleVar1 = d3.scaleThreshold()
    .domain(var2_thresholds) // Replace with the actual range of var1 values
    .range(univariateColorScheme);

  // Create the SVG element
  const svg = d3.create("svg")
    .attr('viewBox', `0 0 ${mapWidth} ${mapHeight+50}`)
    .attr('preserveAspectRatio', 'xMidYMid meet')
    .style('max-width', '100%').style('height', 'auto');

  // Define the projection and path
  const projection = d3.geoIdentity().fitSize([mapWidth, mapHeight], selectedStateFeature);
  const path = d3.geoPath().projection(projection);

  // Draw the counties
  svg.selectAll("path.county")
    .data(filteredCounties)
    .join("path")
      .attr("class", d => `county county-${d.id}`)
      .attr("d", path)
      .attr("fill", d => {
        const value = index.get(d.id);
        return value ? colorScaleVar1(value.var2) : "#ccc";
      })
      .attr("stroke", "white")
      .attr("stroke-width", 0.125)
      .each(function(d) {  // Use 'each' to append a <title> element to each path
        const name = `${d.properties.name}, ${states.get(d.id.slice(0, 2)).name}`;
        const value = index.get(d.id);
        let tooltipText = `${name}\n`;
    
        if (!value || isNaN(value.var2)) {
          tooltipText += "No data";
        } else {
          tooltipText += `${var2_label}: ${isNaN(value.var2) ? "No Data" : value.var2}`;
        }
    
        d3.select(this).append("title").text(tooltipText); // Append <title> element with the tooltip text
      });

  // Draw state borders
  svg.append("path")
    .datum(topojson.mesh(us, us.objects.states, (a, b) => a !== b))
    .attr("fill", "none")
    .attr("stroke", "white")
    .attr("d", path);

  // Legend settings
  const legendWidth = 300;
  const legendHeight = 20;
  const legendX = mapWidth - legendWidth - 650; // 20px padding from the right edge
const legendY = mapHeight - legendHeight + 20;
  
  // Number of legend items (same as the number of colors in your color scale)
  const numLegendItems = univariateColorScheme.length;
  
  // Append a legend group to the SVG
  const legend = svg.append("g")
    .attr("transform", `translate(${legendX}, ${legendY})`);
  
  // Add rectangles for each color
  univariateColorScheme.forEach((color, i) => {
    legend.append("rect")
      .attr("x", i * (legendWidth / numLegendItems))
      .attr("width", legendWidth / numLegendItems)
      .attr("height", legendHeight)
      .attr("fill", color);
  });
  
  // Legend scale that maps data values to x positions
  const legendScale = d3.scaleLinear()
    .domain([Math.min(...var2_tick_values), Math.max(...var2_tick_values)]) 
    .range([0, legendWidth]);
  
 // Legend axis with custom tick values
  const legendAxis = d3.axisBottom(legendScale)
    .tickValues(var2_tick_values) // Explicitly set tick values
    .tickSize(6)
    .tickFormat(d => `${d}`);
  
  // Create and position the legend axis
  const legendAxisGroup = legend.append("g")
    .attr("transform", `translate(0, ${legendHeight})`)
    .call(legendAxis);
  
  // Manually position the ticks at the start of each color square
  legendAxisGroup.selectAll(".tick")
    .attr("transform", (d, i) => {
      const x = i * (legendWidth / univariateColorScheme.length);
      return `translate(${x}, 0)`;
    });

  // Increase the font size of tick values
  legendAxisGroup.selectAll(".tick text")
    .style("font-size", "14px"); // Set the desired font size

  // Add a title to the legend axis
  legendAxisGroup.append("text")
    .attr("class", "axis-title")
    .attr("x", 0) // Position at the start of the axis
    .attr("y", -30) // Adjust the y-position to place above the axis
    .attr("fill", "#000") // Text color
    .attr("text-anchor", "start") // Align the text to the start of the axis
    .style("font-weight", "bold") // Optional: make it bold
    .style("font-size", "14px") // Adjust font size as needed
    .text(var2_label); // Replace with your actual title
  
  // add specific county name
  // Find the specific county feature
  const specificCounty = filteredCounties.find(d => d.id === "20015");
  if (specificCounty) {
    const centroid = path.centroid(specificCounty);
    const countyName = specificCounty.properties.name;
  
    // Append text element for the county name
    svg.append("text")
      .attr("x", centroid[0])
      .attr("y", centroid[1])
      .attr("text-anchor", "middle") // Centers the text at the centroid
      .attr("font-family", "Arial, sans-serif") // Specify the font
      .attr("font-size", "25px") // Adjust font size as needed
      .attr("fill", "white") // Text color
      .text(countyName);
  

     // Calculate position for the dot (offset from the centroid)
    const dotOffsetX = 0; // Horizontal offset, adjust as needed
    const dotOffsetY = 10; // Vertical offset, adjust as needed
    const dotRadius = 5; // Radius of the dot, adjust as needed
  
    // Append circle element for the dot
    svg.append("circle")
      .attr("cx", centroid[0] + dotOffsetX)
      .attr("cy", centroid[1] + dotOffsetY)
      .attr("r", dotRadius) // Radius of the dot
      .attr("fill", "white"); // Color of the dot
  }

  return svg.node();
}


function _chart_univariate_var1(data,states,selectedState,topojson,us,blueColorScheme,d3,var1_thresholds,var1_label,var1_tick_values)
{
  // Define the width and height of the map
  const mapWidth = 980;
const mapHeight = 350;

   const index = new Map(data.map(({ county, ...rest }) => [county, rest]));
  const selectedStateId = Array.from(states).find(([key, value]) => value.name === selectedState)?.[0];
  const filteredCounties = topojson.feature(us, us.objects.counties).features.filter(d => d.id.startsWith(selectedStateId));
  const selectedStateFeature = topojson.feature(us, us.objects.states).features.find(d => d.id === selectedStateId);


  // Define the color scale for var1
  const univariateColorScheme = blueColorScheme; // Selecting 3 colors from the original scheme
  const colorScaleVar1 = d3.scaleThreshold()
    .domain(var1_thresholds) // Replace with the actual range of var1 values
    .range(univariateColorScheme);

  // Create the SVG element
  const svg = d3.create("svg")
    .attr('viewBox', `0 0 ${mapWidth} ${mapHeight+50}`)
    .attr('preserveAspectRatio', 'xMidYMid meet')
    .style('max-width', '100%').style('height', 'auto');

  // Define the projection and path
  const projection = d3.geoIdentity().fitSize([mapWidth, mapHeight], selectedStateFeature);
  const path = d3.geoPath().projection(projection);
  
  // Draw the counties
  svg.selectAll("path.county")
    .data(filteredCounties)
    .join("path")
      .attr("class", d => `county county-${d.id}`)
      .attr("d", path)
      .attr("fill", d => {
        const value = index.get(d.id);
        return value ? colorScaleVar1(value.var1) : "#ccc";
      })
      .attr("stroke", "white")
      .attr("stroke-width", 0.125)
      .each(function(d) {  // Use 'each' to append a <title> element to each path
        const name = `${d.properties.name}, ${states.get(d.id.slice(0, 2)).name}`;
        const value = index.get(d.id);
        let tooltipText = `${name}\n`;
    
        if (!value || (isNaN(value.var1))) {
          tooltipText += "No data";
        } else {
          tooltipText += `${var1_label}: ${isNaN(value.var1) ? "No Data" : value.var1}`;
        }
    
        d3.select(this).append("title").text(tooltipText); // Append <title> element with the tooltip text
      });

  // Draw state borders
  svg.append("path")
    .datum(topojson.mesh(us, us.objects.states, (a, b) => a !== b))
    .attr("fill", "none")
    .attr("stroke", "white")
    .attr("d", path);

  // Legend settings
  const legendWidth = 300;
  const legendHeight = 20;
  const legendX = mapWidth - legendWidth - 650; // 20px padding from the right edge
const legendY = mapHeight - legendHeight + 20;
  
  // Number of legend items (same as the number of colors in your color scale)
  const numLegendItems = univariateColorScheme.length;
  
  // Append a legend group to the SVG
  const legend = svg.append("g")
    .attr("transform", `translate(${legendX}, ${legendY})`);
  
  // Add rectangles for each color
  univariateColorScheme.forEach((color, i) => {
    legend.append("rect")
      .attr("x", i * (legendWidth / numLegendItems))
      .attr("width", legendWidth / numLegendItems)
      .attr("height", legendHeight)
      .attr("fill", color);
  });
  
  // Legend scale that maps data values to x positions
  const legendScale = d3.scaleLinear()
    .domain([Math.min(...var1_tick_values), Math.max(...var1_tick_values)]) 
    .range([0, legendWidth]);
  
 // Legend axis with custom tick values
  const legendAxis = d3.axisBottom(legendScale)
    .tickValues(var1_tick_values) // Explicitly set tick values
    .tickSize(6)
    .tickFormat(d => `${d}`);
  
  // Create and position the legend axis
  const legendAxisGroup = legend.append("g")
    .attr("transform", `translate(0, ${legendHeight})`)
    .call(legendAxis);
  
  // Manually position the ticks at the start of each color square
  legendAxisGroup.selectAll(".tick")
    .attr("transform", (d, i) => {
      const x = i * (legendWidth / univariateColorScheme.length);
      return `translate(${x}, 0)`;
    });

  // Increase the font size of tick values
  legendAxisGroup.selectAll(".tick text")
    .style("font-size", "14px"); // Set the desired font size

  // Add a title to the legend axis
  legendAxisGroup.append("text")
    .attr("class", "axis-title")
    .attr("x", 0) // Position at the start of the axis
    .attr("y", -30) // Adjust the y-position to place above the axis
    .attr("fill", "#000") // Text color
    .attr("text-anchor", "start") // Align the text to the start of the axis
    .style("font-weight", "bold") // Optional: make it bold
    .style("font-size", "14px") // Adjust font size as needed
    .text(var1_label); // Replace with your actual title

   // add specific county name
  // Find the specific county feature
  const specificCounty = filteredCounties.find(d => d.id === "20015");
  if (specificCounty) {
    const centroid = path.centroid(specificCounty);
    const countyName = specificCounty.properties.name;
  
    // Append text element for the county name
    svg.append("text")
      .attr("x", centroid[0])
      .attr("y", centroid[1])
      .attr("text-anchor", "middle") // Centers the text at the centroid
      .attr("font-family", "Arial, sans-serif") // Specify the font
      .attr("font-size", "25px") // Adjust font size as needed
      .attr("fill", "white") // Text color
      .text(countyName);
  

     // Calculate position for the dot (offset from the centroid)
    const dotOffsetX = 0; // Horizontal offset, adjust as needed
    const dotOffsetY = 10; // Vertical offset, adjust as needed
    const dotRadius = 5; // Radius of the dot, adjust as needed
  
    // Append circle element for the dot
    svg.append("circle")
      .attr("cx", centroid[0] + dotOffsetX)
      .attr("cy", centroid[1] + dotOffsetY)
      .attr("r", dotRadius) // Radius of the dot
      .attr("fill", "white"); // Color of the dot
  }
  
  return svg.node();
}


function _blueColorScheme(){return(
["#a6d9d9", "#5ac8c8","#5a9baa"]
)}

function _redColorScheme(){return(
["#e89baa", "#e8002e", "#a6002e"]
)}

function _18(md){return(
md`# Global Values`
)}

function _scheme(Inputs,schemes){return(
Inputs.select(new Map(schemes.map(s => [s.name, s.colors])), {key: "RdBu", label: "Color scheme"})
)}

function _selectedState(html,states)
{
  const form = html`<form style="font-size: 25px; line-height: 1.5;">
    <select name="state">
      ${Array.from(states.values())
        .sort((a, b) => a.name.localeCompare(b.name)) // Sorting states alphabetically
        .map(s => html`<option value="${s.name}" ${s.name === "Kansas" ? 'selected' : ''}>${s.name}</option>`)
      }
    </select>
  </form>`;

  form.oninput = event => {
    form.value = form.elements.state.value;
  };

  // Set the default value to Nebraska
  form.value = "Kansas";

  return form;
}


function _width(){return(
800
)}

function _var1_label(){return(
"Vaccination (%)"
)}

function _var2_label(){return(
"Mortality"
)}

function _var1_definition(){return(
"Percentage of the <br> population fully vaccinated."
)}

function _var2_definition(){return(
"The number of people who <br> had the disease and died from it."
)}

function _height(){return(
500
)}

function _var2_thresholds_computed(d3,dataFiltered){return(
d3.scaleQuantile(dataFiltered.map(d => d.var2), [0, 1, 2]).quantiles()
)}

function _var2_thresholds(){return(
[10, 20]
)}

function _var2_tick_values(){return(
[0,10,20]
)}

function _var1_thresholds_computed(d3,dataFiltered){return(
d3.scaleQuantile(dataFiltered.map(d => d.var1), [0, 1, 2]).quantiles()
)}

function _var1_thresholds(){return(
[50,60]
)}

function _var1_tick_values(){return(
[0,50,60]
)}

function _date_filter(){return(
"2021-09"
)}

function _34(md){return(
md`# Tooltip Customization`
)}

function _35(md){return(
md`# Map Functions`
)}

function _label(labels){return(
i => labels[i] ? ` (${labels[i]})` : ""
)}

function _labels(){return(
["low", "medium", "high"]
)}

function _color(d3){return(
d3.scaleSequential(d3.interpolateBlues).domain([0, 1])
)}

function _schemes(){return(
[
  {
    name: "RdBu", 
    colors: ["#d3d3d3", "#97c5c5", "#52b6b6", 
             "#c9818e", "#907985", "#4e6f7a", 
             "#ba0021", "#85001f", "#48001c"]
  },
  {
    name: "BuPu", 
    colors: [
      "#e8e8e8", "#ace4e4", "#5ac8c8",
      "#dfb0d6", "#a5add3", "#5698b9", 
      "#be64ac", "#8c62aa", "#3b4994"
    ]
  },
  {
    name: "GnBu", 
    colors: [
      "#e8e8e8", "#b5c0da", "#6c83b5",
      "#b8d6be", "#90b2b3", "#567994",
      "#73ae80", "#5a9178", "#2a5a5b"
    ]
  },
  {
    name: "PuOr", 
    colors: [
      "#e8e8e8", "#e4d9ac", "#c8b35a",
      "#cbb8d7", "#c8ada0", "#af8e53",
      "#9972af", "#976b82", "#804d36"
    ]
  }
]
)}

function _projection(d3,width,height){return(
(stateFeature) => {
  const [[x0, y0], [x1, y1]] = d3.geoPath().bounds(stateFeature);
  const dx = x1 - x0;
  const dy = y1 - y0;
  const x = (x0 + x1) / 2;
  const y = (y0 + y1) / 2;
  const scale = Math.max(1, Math.min(8, 0.9 / Math.max(dx / width, dy / height)));
  const translate = [width / 2 - scale * x, height / 2 - scale * y];

  return d3.geoIdentity().translate(translate).scale(scale);
}
)}

function _41(md){return(
md`# Legend Customization`
)}

function _bivariateClass(var2_thresholds,var1_thresholds)
{
  const d = var2_thresholds; // thresholds for var2
  const o = var1_thresholds; // thresholds for var1
  return (value) => {
    const { var2: a, var1: b } = value;
    const classA = isNaN(a) ? "NaN" : +(a > d[0]) + (a > d[1]);
    const classB = isNaN(b) ? "NaN" : +(b > o[0]) + (b > o[1]);
    return `class-${classA}-${classB}`;
  };
}


function _43(md){return(
md`# Data Loading & preparation`
)}

function _data(FileAttachment,date_filter){return(
FileAttachment("kansas-polio-covid-dissertation-data-2021-09.csv").csv()
  .then((data) => {
    return data.filter(d => new Date(d.date).toISOString().slice(0, 7) === date_filter)
    .map(d => {
      d.var1 = +d.var1; // type as numeric
      d.var2 = +d.var2;
      return d;
    });
  })
)}

function _index(data){return(
new Map(data.map(d => [d.county, d]))
)}

function _dataFiltered(data,selectedState){return(
data.filter(d => d.state === selectedState)
)}

function _47(md){return(
md`---
# **Geographic data** is our usual counties TopoJSON file, preprojected with the Albers-USA projection to a 975&times;610 frame.`
)}

function _us(FileAttachment){return(
FileAttachment("counties-albers-10m.json").json()
)}

function _states(us){return(
new Map(us.objects.states.geometries.map(d => [d.id, d.properties]))
)}

export default function define(runtime, observer) {
  const main = runtime.module();
  function toString() { return this.url; }
  const fileAttachments = new Map([
    ["counties-albers-10m.json", {url: new URL("./files/1ec3edc43ba66c0db419744c479d1b5118bb405587189f3ad739a10853f6f933d86824e809f4b4ad18053ab33fb5dc7c5f3d6bc601654c8ea976afd5b321f517.json", import.meta.url), mimeType: "application/json", toString}],
    ["kansas-polio-covid-dissertation-data-2021-09.csv", {url: new URL("./files/c651548a8825cae61a1fb03ba0ce1270d5b9675f59a96a1cfd7a8e9607a6f7370aff5f7a9f5f5fa0f224abe041eb3ae798bc81e751f9b7925199cd9399429453.csv", import.meta.url), mimeType: "text/csv", toString}]
  ]);
  main.builtin("FileAttachment", runtime.fileAttachments(name => fileAttachments.get(name)));
  main.variable(observer()).define(["html","chart_univariate_var1","chart_univariate_var2","viewof radios","submitSelect","message_mapClick"], _2);
  main.variable(observer()).define(["md"], _3);
  main.variable(observer("submitSelect")).define("submitSelect", ["html","radios","submitted","var1_thresholds","var1_thresholds_computed","var2_thresholds","var2_thresholds_computed","date_filter","sendDataToServer","mutable message_mapClick","mutable submitted"], _submitSelect);
  main.variable(observer("serverUrl")).define("serverUrl", _serverUrl);
  main.variable(observer("sendDataToServer")).define("sendDataToServer", ["serverUrl"], _sendDataToServer);
  main.define("initial submitted", _submitted);
  main.variable(observer("mutable submitted")).define("mutable submitted", ["Mutable", "initial submitted"], (M, _) => new M(_));
  main.variable(observer("submitted")).define("submitted", ["mutable submitted"], _ => _.generator);
  main.define("initial message_mapClick", _message_mapClick);
  main.variable(observer("mutable message_mapClick")).define("mutable message_mapClick", ["Mutable", "initial message_mapClick"], (M, _) => new M(_));
  main.variable(observer("message_mapClick")).define("message_mapClick", ["mutable message_mapClick"], _ => _.generator);
  main.define("initial mapSelectValue", _mapSelectValue);
  main.variable(observer("mutable mapSelectValue")).define("mutable mapSelectValue", ["Mutable", "initial mapSelectValue"], (M, _) => new M(_));
  main.variable(observer("mapSelectValue")).define("mapSelectValue", ["mutable mapSelectValue"], _ => _.generator);
  main.variable(observer("viewof radios")).define("viewof radios", ["html"], _radios);
  main.variable(observer("radios")).define("radios", ["Generators", "viewof radios"], (G, _) => G.input(_));
  main.variable(observer()).define(["html"], _11);
  main.variable(observer()).define(["html"], _12);
  main.variable(observer()).define(["md"], _13);
  main.variable(observer("chart_univariate_var2")).define("chart_univariate_var2", ["data","states","selectedState","topojson","us","redColorScheme","d3","var2_thresholds","var2_label","var2_tick_values"], _chart_univariate_var2);
  main.variable(observer("chart_univariate_var1")).define("chart_univariate_var1", ["data","states","selectedState","topojson","us","blueColorScheme","d3","var1_thresholds","var1_label","var1_tick_values"], _chart_univariate_var1);
  main.variable(observer("blueColorScheme")).define("blueColorScheme", _blueColorScheme);
  main.variable(observer("redColorScheme")).define("redColorScheme", _redColorScheme);
  main.variable(observer()).define(["md"], _18);
  main.variable(observer("viewof scheme")).define("viewof scheme", ["Inputs","schemes"], _scheme);
  main.variable(observer("scheme")).define("scheme", ["Generators", "viewof scheme"], (G, _) => G.input(_));
  main.variable(observer("viewof selectedState")).define("viewof selectedState", ["html","states"], _selectedState);
  main.variable(observer("selectedState")).define("selectedState", ["Generators", "viewof selectedState"], (G, _) => G.input(_));
  main.variable(observer("width")).define("width", _width);
  main.variable(observer("var1_label")).define("var1_label", _var1_label);
  main.variable(observer("var2_label")).define("var2_label", _var2_label);
  main.variable(observer("var1_definition")).define("var1_definition", _var1_definition);
  main.variable(observer("var2_definition")).define("var2_definition", _var2_definition);
  main.variable(observer("height")).define("height", _height);
  main.variable(observer("var2_thresholds_computed")).define("var2_thresholds_computed", ["d3","dataFiltered"], _var2_thresholds_computed);
  main.variable(observer("var2_thresholds")).define("var2_thresholds", _var2_thresholds);
  main.variable(observer("var2_tick_values")).define("var2_tick_values", _var2_tick_values);
  main.variable(observer("var1_thresholds_computed")).define("var1_thresholds_computed", ["d3","dataFiltered"], _var1_thresholds_computed);
  main.variable(observer("var1_thresholds")).define("var1_thresholds", _var1_thresholds);
  main.variable(observer("var1_tick_values")).define("var1_tick_values", _var1_tick_values);
  main.variable(observer("date_filter")).define("date_filter", _date_filter);
  main.variable(observer()).define(["md"], _34);
  main.variable(observer()).define(["md"], _35);
  main.variable(observer("label")).define("label", ["labels"], _label);
  main.variable(observer("labels")).define("labels", _labels);
  main.variable(observer("color")).define("color", ["d3"], _color);
  main.variable(observer("schemes")).define("schemes", _schemes);
  main.variable(observer("projection")).define("projection", ["d3","width","height"], _projection);
  main.variable(observer()).define(["md"], _41);
  main.variable(observer("bivariateClass")).define("bivariateClass", ["var2_thresholds","var1_thresholds"], _bivariateClass);
  main.variable(observer()).define(["md"], _43);
  main.variable(observer("data")).define("data", ["FileAttachment","date_filter"], _data);
  main.variable(observer("index")).define("index", ["data"], _index);
  main.variable(observer("dataFiltered")).define("dataFiltered", ["data","selectedState"], _dataFiltered);
  main.variable(observer()).define(["md"], _47);
  main.variable(observer("us")).define("us", ["FileAttachment"], _us);
  main.variable(observer("states")).define("states", ["us"], _states);
  return main;
}
