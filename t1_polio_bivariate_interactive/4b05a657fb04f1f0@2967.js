function _1(md){return(
md`# T1 Bivariate Interactive`
)}

function _2(html,chart_select,$0,submitSelect,message_mapClick){return(
html`<div style="display: flex; justify-content: space-around; align-items: start;">
  <div style="flex-basis: 60%;">${chart_select}</div>
  <div style="flex-basis: 40%;">
    <div>${$0}</div>
    <div style="margin-top: 1em;">${submitSelect}</div>
    <div style="margin-top: 1em; font-size: 25px;">${message_mapClick}</div>
  </div>
   <div style="height: 1500px;"></div>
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
        "question": "t1_bivInteract",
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

function _9(radios){return(
radios
)}

function _region_y(){return(
["31165","31045","31013","31161","31031","31171","31113","31117","31091","31075","31005","31069","31123","31007","31157"]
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


function _13(html){return(
html`
<style>
.selected {
  stroke: #cddc39;
  stroke-width: 8;
}
</style>
`
)}

function _14(html){return(
html`
<style>
  body {
    overflow: hidden;
  }
</style>
`
)}

function _15(md){return(
md`# Map & Legend functions`
)}

function _chart_select(d3,bivariateClass,scheme,data,states,selectedState,topojson,us,var2_thresholds,var1_thresholds,var1_label,var2_label,getLegendMessage,tooltip_message,legend,var1_definition,var2_definition)
{
  const highlightColor = "#ffd700"; // Bright yellow for highlighting
  const mapWidth = 980; // Set the desired width for the map
  const mapHeight = 800; // Set the desired height for the map
  const svg = d3.create("svg")
    .attr('viewBox', `0 0 ${mapWidth} ${mapHeight}`)
    .attr('preserveAspectRatio', 'xMidYMid meet')
    .style('max-width', '100%').style('height', 'auto');
  
  // Create a mapping from class names to indexes
  const classNameToIndex = {};
  d3.cross([0, 1, 2], [0, 1, 2]).forEach((d, i) => {
    const className = bivariateClass({ var2: d[0], var1: d[1] });
    classNameToIndex[className] = i;
  });

  // Adjust the color scale to use this mapping
  const colorScale = d3.scaleOrdinal()
    .domain(Object.keys(classNameToIndex))
    .range(scheme);

  const index = new Map(data.map(({ county, ...rest }) => [county, rest]));
  const selectedStateId = Array.from(states).find(([key, value]) => value.name === selectedState)?.[0];
  const filteredCounties = topojson.feature(us, us.objects.counties).features.filter(d => d.id.startsWith(selectedStateId));
  const selectedStateFeature = topojson.feature(us, us.objects.states).features.find(d => d.id === selectedStateId);

  // Define the adjusted projection
  const projection = d3.geoIdentity().fitSize([900, 500], selectedStateFeature); // map size
  const path = d3.geoPath().projection(projection);

  
  // Draw counties with a check for undefined values
  svg.selectAll("path.county")
    .data(filteredCounties)
    .join("path")
    .attr("class", d => {
      const value = index.get(d.id);
      if (!value) return "county county-no-data";
      return `county ${bivariateClass(value)}`;
    })
    .attr("d", path)
    .attr("fill", d => {
      const value = index.get(d.id);
      if (!value) return "#ccc"; // Default color for missing data

      // Use direct color assignment based on the same logic as the legend
      const { var2: a, var1: b } = value;
      const indexA = isNaN(a) ? 0 : +(a > var2_thresholds[0]) + (a > var2_thresholds[1]);
      const indexB = isNaN(b) ? 0 : +(b > var1_thresholds[0]) + (b > var1_thresholds[1]);
      const colorIndex = indexA * 3 + indexB;

      return scheme[colorIndex]; // Directly use the scheme array
    })
    .attr("stroke", "white")
    .attr("stroke-width", 0.125)
    .each(function(d) {  // Use 'each' to append a <title> element to each path
      const name = `${d.properties.name}, ${states.get(d.id.slice(0, 2)).name}`;
      const value = index.get(d.id);
      let tooltipText = `${name}\n`;
  
      if (!value || (isNaN(value.var1) && isNaN(value.var2))) {
        tooltipText += "No data";
      } else {
        tooltipText += `${var1_label}: ${isNaN(value.var1) ? "No Data" : value.var1}\n`;
        tooltipText += `${var2_label}: ${isNaN(value.var2) ? "No Data" : value.var2}`;
      }
  
      d3.select(this).append("title").text(tooltipText); // Append <title> element with the tooltip text
    })
    
    .on("mouseover", function(event, d) {
        // Optional: highlight the county
        d3.select(this).attr("stroke", highlightColor).attr("stroke-width", 5);

      // Get the class name for the corresponding legend item
      const value = index.get(d.id);
      if (value) {
        const { var2: a, var1: b } = value;
        const indexA = isNaN(a) ? 0 : +(a > var2_thresholds[0]) + (a > var2_thresholds[1]);
        const indexB = isNaN(b) ? 0 : +(b > var1_thresholds[0]) + (b > var1_thresholds[1]);
        const colorIndex = indexA * 3 + indexB;
        const legendClass = `legend-color-${colorIndex}`;
    
        // Highlight the corresponding legend square
        d3.selectAll(`.legend-item.${legendClass}`)
          .attr("stroke", highlightColor)
          .attr("stroke-width", 5);
    
        // Update the tooltip message
        const message = getLegendMessage([indexB, indexA], var1_label, var2_label, scheme);
        tooltip_message.html(message);
      }
    })
      .on("mouseout", function(event, d) {
        d3.select(this).attr("stroke", "white").attr("stroke-width", 0.125);
      
        // Get the class name for the corresponding legend item
        const value = index.get(d.id);
        if (value) {
          const { var2: a, var1: b } = value;
          const indexA = isNaN(a) ? 0 : +(a > var2_thresholds[0]) + (a > var2_thresholds[1]);
          const indexB = isNaN(b) ? 0 : +(b > var1_thresholds[0]) + (b > var1_thresholds[1]);
          const colorIndex = indexA * 3 + indexB;
          const legendClass = `legend-color-${colorIndex}`;
      
          // Remove highlight from the corresponding legend square
          d3.selectAll(`.legend-item.${legendClass}`)
            .attr("stroke", "grey")
            .attr("stroke-width", 1);
        }
      
        // Reset the tooltip message to default
        tooltip_message.html("&#9432");
      })
  // Draw state borders
  svg.append("path")
    .datum(topojson.mesh(us, us.objects.states, (a, b) => a !== b))
    .attr("fill", "none")
    .attr("stroke", "white")
    .attr("d", path);

    // Now, append the legend. Adjust the transform to position the legend on the bottom left.
  // The exact values for translation will depend on the size of your legend
  const legendWidth = 100; // Width of the legend, adjust if necessary
  const legendHeight = 150; // Height of the legend, adjust if necessary
  const legendX = -5; // Distance from the left edge of the SVG
  const legendY = mapHeight - legendHeight - 140; // Distance from the bottom edge of the SVG

  // Append the legend group and translate it to the bottom left corner
  svg.append("g")
    .attr("transform", `translate(${legendX}, ${legendY})`)
    .call(svg => svg.append(() => legend(colorScale, var1_label, var2_label, var1_definition, var2_definition)));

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


function _legend(d3,scheme,getLegendMessage,tooltip_message,var1_thresholds,var2_thresholds){return(
(colorScale, var1_label, var2_label, var1_definition, var2_definition) => {
  
  const highlightColor = "#ffd700"; // Bright yellow for highlighting
  const width = 300;  // Width of the legend
  const height = 200; // Height of the legend
  const labelMarginVar1 = 100; // Extra space for Variable 1 label
  const labelMarginVar2 = 30; // Reduced extra space for Variable 2 label
  const svg = d3.create("svg")
                .attr("width", 300 + labelMarginVar2) // Add extra space for Var2 label
                .attr("height", 200 + labelMarginVar1); // Add extra space for Var1 label
  
  // Calculate label positions
  const labelOffset = 0;
  const var1LabelX = width / 10;
  const var1LabelY = 210 + labelOffset;
  const var2LabelX = -labelOffset;
  const var2LabelY = height / 4;

  // Use cross to generate coordinates, with [0, 0] representing the bottom-left square
  const squares = d3.cross([0, 1, 2], [0, 1, 2]); 
  const squareSize = 50; // Square size
  const squareSpacing = 51; // Increased space between squares

  svg.selectAll("rect")
    .data(squares)
    .join("rect")
      // Adjust x and y to position squares from bottom-left to top-right
      .attr("x", d => squareSpacing * d[0] + (width - squareSpacing * 3) / 2 - squareSize / 2)
      .attr("y", d => height - squareSpacing * (d[1] + 1) + (height - squareSpacing * 3) / 2 - squareSize / 2)
      .attr("width", squareSize)
      .attr("height", squareSize)
      .attr("fill", d => scheme[3 * d[1] + d[0]]) // Use the original indexing order
      .attr("stroke", "grey")
      .attr("stroke-width", 1)
      .attr("class", d => `legend-item legend-color-${d[1] * 3 + d[0]}`)
      .on("mouseover", function(event, d) {
        let summary = ""; // Your existing logic for summary
        // Highlight the legend box
        d3.select(this)
          .attr("stroke", highlightColor)
          .attr("stroke-width", 5);

      // Highlight corresponding counties on the map
      const legendClass = `class-${d[1]}-${d[0]}`;
        d3.selectAll(`.${legendClass}`)
          .attr("stroke", highlightColor)
          .attr("stroke-width", 8);
      const color = scheme[3 * d[1] + d[0]];

      const message = getLegendMessage(d, var1_label, var2_label, scheme);
  tooltip_message.html(message);
      })
      .on("mouseout", function(event, d) {
        tooltip_message.html("&#9432");
        // Remove highlight from the legend box
        d3.select(this)
          .attr("stroke", "grey")
          .attr("stroke-width", 1);

        // Remove highlight from corresponding counties on the map
        const legendClass = `class-${d[1]}-${d[0]}`;
        d3.selectAll(`.${legendClass}`)
          .attr("stroke", "white")
          .attr("stroke-width", 0.125);
      });

 // Add Variable 1 axis label (bottom) with tooltip
  svg.append("text")
     .attr("x", width / 2.2)
     .attr("y", height + labelMarginVar1 / 2)
     .attr("text-anchor", "middle")
     .text(var1_label)
     .on("mouseover", function() {
  tooltip_message.html(`<strong>${var1_label}</strong><br>${var1_definition}`);
})
     .on("mouseout", function() {
  tooltip_message.html("&#9432");
});

  // Add Variable 2 axis label (side) with tooltip
  svg.append("text")
     .attr("transform", `translate(${labelMarginVar2 / 1.5}, ${height / 1.65}) rotate(-90)`)
     .attr("text-anchor", "middle")
     .text(var2_label)
     .on("mouseover", function() {
  tooltip_message.html(`<strong>${var2_label}</strong><br>${var2_definition}`);
})

     .on("mouseout", function() {
  tooltip_message.html("&#9432");
});

  // Definitions for arrow markers
  const arrowDefs = svg.append('defs');
  arrowDefs.append('marker')
    .attr('id', 'arrowhead')
    .attr('markerWidth', 10)
    .attr('markerHeight', 7)
    .attr('refX', 10)
    .attr('refY', 3.5)
    .attr('orient', 'auto')
    .append('polygon')
    .attr('points', '0 0, 10 3.5, 0 7');

  // X-axis arrow
  svg.append('line')
    .attr('x1', squareSize - 2)
    .attr('x2', (squareSpacing + 4) * 4) // size of arrow
    .attr('y1', height - 2)
    .attr('y2', height - 2)
    .attr('stroke-width', 2)
    .attr('stroke', 'black')
    .attr('marker-end', 'url(#arrowhead)');

  // Y-axis arrow
  svg.append('line')
    .attr('x1', squareSize - 2)
    .attr('x2', squareSize - 2)
    .attr('y1', (squareSpacing) * 4 - 6)
    .attr('y2', labelMarginVar1 / 2.5 - 12) // size of arrow
    .attr('stroke-width', 2)
    .attr('stroke', 'black')
    .attr('marker-end', 'url(#arrowhead)');

  // Threshold values along the x-axis
  var1_thresholds.forEach((threshold, i) => {
    svg.append('text')
      .attr('x', squareSpacing * (i + 2))
      .attr('y', height + labelMarginVar1 / 2 - 45) // Adjust as needed
      .attr('text-anchor', 'middle')
      .attr('alignment-baseline', 'hanging')
      .text(threshold);
  });

  // X-axis ticks
  var1_thresholds.forEach((threshold, i) => {
    const xPos = squareSpacing * (i + 2) - 3;
    svg.append('line')
      .attr('x1', xPos)
      .attr('y1', height - 2)
      .attr('x2', xPos)
      .attr('y2', height + 4) // Adjust as needed for tick length
      .attr('stroke', 'black')
      .attr('stroke-width', 1);
  });  

  // Threshold values along the y-axis
  var2_thresholds.forEach((threshold, i) => {
    svg.append('text')
      .attr('transform', `translate(${30}, ${(height - squareSpacing * (i + 1))}) rotate(-90)`) // Adjust as needed
      .attr('text-anchor', 'middle')
      .attr('alignment-baseline', 'hanging')
      .text(threshold);
  });

  // Y-axis ticks
  var2_thresholds.forEach((threshold, i) => {
    const yPos = height - squareSpacing * (i + 1) - 2;
    svg.append('line')
      .attr('x1', squareSize - 2)
      .attr('y1', yPos)
      .attr('x2', squareSize - 6) // Adjust as needed for tick length
      .attr('y2', yPos)
      .attr('stroke', 'black')
      .attr('stroke-width', 1);
  });

  return svg.node();
}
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
"Vaccination %"
)}

function _var2_label(){return(
"Mortality"
)}

function _var1_definition(){return(
"Percentage of the population<br>  fully vaccinated against Polio."
)}

function _var2_definition(){return(
"The number of people who <br> had Polio and died from it."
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

function _var1_thresholds_computed(d3,dataFiltered){return(
d3.scaleQuantile(dataFiltered.map(d => d.var1), [0, 1, 2]).quantiles()
)}

function _var1_thresholds(){return(
[50,60]
)}

function _date_filter(){return(
"2021-09"
)}

function _32(md){return(
md`# Tooltip Customization`
)}

function _getLegendMessage(){return(
function getLegendMessage(d, var1_label, var2_label, scheme) {
  const level = ["low", "medium", "high"];
  const levelColor = d => scheme[3 * d[1] + d[0]];
  
  // Only apply color to the level text, not the entire label
  const var1Level = `<span style="color: ${levelColor([d[0], 0])}; ">${level[d[0]]}</span>`;
  const var2Level = `<span style="color: ${levelColor([0, d[1]])}; ">${level[d[1]]}</span>`;

  // Construct the content with the variable labels in default color
  const var1Content = `${var1_label} (${var1Level})`;
  const var2Content = `${var2_label} (${var2Level})`;

  return `<strong>${var1Content}<br>${var2Content}`;
}
)}

function _tooltip_message(d3){return(
d3.select("body").append("div")
                          .attr("class", "tooltip-message")
                          .style("opacity", 1)
                          .style("position", "absolute")
                          .style("left", "250px") // Adjust as per your layout
                          .style("top", "690px") // Adjust as per your layout
                          .style("background-color", "#f9f9f9") // Light background for modern look
                          .style("border", "1px solid #ddd") // Lighter border
                          .style("padding", "10px") // More padding for better spacing
                          .style("border-radius", "8px") // Rounded corners
                          .style("font-family", "Arial, sans-serif")
                          .style("font-size", "20px") // Change 16px to your desired font size
                          .style("box-shadow", "0 2px 4px rgba(0,0,0,0.2)") // Soft shadow for depth
                          .style("-webkit-text-stroke", "0.2px black")                          
                          .append("div")
                          .attr("class", "tooltip-content") 
                          .html("&#9432")
)}

function _35(tooltip_message,d3){return(
tooltip_message
  .on("mouseover", function() {
    d3.select(this)
      .html("Hover over the legend or axis labels for more information"); // Message to display on hover
  })
  .on("mouseout", function() {
    d3.select(this)
      .html("&#9432"); // Revert to default content
  })
)}

function _36(html){return(
html`<style>
  g[aria-label="tip"] text {
    font-size: 15px !important;
  }
</style>`
)}

function _37(html){return(
html`<style>
  .tooltip {
    position: relative;
    text-align: center;
    width: 200px;
    height: auto;
    padding: 2px;
    font: 14px sans-serif;
    border: 0px;
    border-radius: 8px;
}
</style>`
)}

function _38(md){return(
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
    colors: ["#e8e8e8", "#a6d9d9", "#5ac8c8", 
             "#e89baa", "#a69baa", "#5a9baa", 
             "#e8002e", "#a6002e", "#5a002e"]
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

function _44(md){return(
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


function _46(md){return(
md`# Data Loading & preparation`
)}

function _data(FileAttachment,date_filter){return(
FileAttachment("kansas-polio-covid-dissertation-data-2021-09@5.csv").csv()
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

function _50(md){return(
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
    ["kansas-polio-covid-dissertation-data-2021-09@5.csv", {url: new URL("./files/c651548a8825cae61a1fb03ba0ce1270d5b9675f59a96a1cfd7a8e9607a6f7370aff5f7a9f5f5fa0f224abe041eb3ae798bc81e751f9b7925199cd9399429453.csv", import.meta.url), mimeType: "text/csv", toString}]
  ]);
  main.builtin("FileAttachment", runtime.fileAttachments(name => fileAttachments.get(name)));
  main.variable(observer()).define(["html","chart_select","viewof radios","submitSelect","message_mapClick"], _2);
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
  main.variable(observer()).define(["radios"], _9);
  main.variable(observer("region_y")).define("region_y", _region_y);
  main.define("initial mapSelectValue", _mapSelectValue);
  main.variable(observer("mutable mapSelectValue")).define("mutable mapSelectValue", ["Mutable", "initial mapSelectValue"], (M, _) => new M(_));
  main.variable(observer("mapSelectValue")).define("mapSelectValue", ["mutable mapSelectValue"], _ => _.generator);
  main.variable(observer("viewof radios")).define("viewof radios", ["html"], _radios);
  main.variable(observer("radios")).define("radios", ["Generators", "viewof radios"], (G, _) => G.input(_));
  main.variable(observer()).define(["html"], _13);
  main.variable(observer()).define(["html"], _14);
  main.variable(observer()).define(["md"], _15);
  main.variable(observer("chart_select")).define("chart_select", ["d3","bivariateClass","scheme","data","states","selectedState","topojson","us","var2_thresholds","var1_thresholds","var1_label","var2_label","getLegendMessage","tooltip_message","legend","var1_definition","var2_definition"], _chart_select);
  main.variable(observer("legend")).define("legend", ["d3","scheme","getLegendMessage","tooltip_message","var1_thresholds","var2_thresholds"], _legend);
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
  main.variable(observer("var1_thresholds_computed")).define("var1_thresholds_computed", ["d3","dataFiltered"], _var1_thresholds_computed);
  main.variable(observer("var1_thresholds")).define("var1_thresholds", _var1_thresholds);
  main.variable(observer("date_filter")).define("date_filter", _date_filter);
  main.variable(observer()).define(["md"], _32);
  main.variable(observer("getLegendMessage")).define("getLegendMessage", _getLegendMessage);
  main.variable(observer("tooltip_message")).define("tooltip_message", ["d3"], _tooltip_message);
  main.variable(observer()).define(["tooltip_message","d3"], _35);
  main.variable(observer()).define(["html"], _36);
  main.variable(observer()).define(["html"], _37);
  main.variable(observer()).define(["md"], _38);
  main.variable(observer("label")).define("label", ["labels"], _label);
  main.variable(observer("labels")).define("labels", _labels);
  main.variable(observer("color")).define("color", ["d3"], _color);
  main.variable(observer("schemes")).define("schemes", _schemes);
  main.variable(observer("projection")).define("projection", ["d3","width","height"], _projection);
  main.variable(observer()).define(["md"], _44);
  main.variable(observer("bivariateClass")).define("bivariateClass", ["var2_thresholds","var1_thresholds"], _bivariateClass);
  main.variable(observer()).define(["md"], _46);
  main.variable(observer("data")).define("data", ["FileAttachment","date_filter"], _data);
  main.variable(observer("index")).define("index", ["data"], _index);
  main.variable(observer("dataFiltered")).define("dataFiltered", ["data","selectedState"], _dataFiltered);
  main.variable(observer()).define(["md"], _50);
  main.variable(observer("us")).define("us", ["FileAttachment"], _us);
  main.variable(observer("states")).define("states", ["us"], _states);
  return main;
}
