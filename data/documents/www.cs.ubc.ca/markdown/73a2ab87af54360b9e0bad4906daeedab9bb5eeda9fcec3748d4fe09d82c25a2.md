## Languages and libraries for building visualizations

**[D3\.js \(Data\-Driven Documents\)](https://d3js.org/)**  

D3\.js \(Data\-Driven Documents\) is a Javascript library for "manipulating documents based on data"\. Since appearing in a [2011 InfoVis research paper](https://vis.stanford.edu/papers/d3) by [M\. Bostock](https://bost.ocks.org/mike/) et al\., D3\.js has become a standard for developing custom data visualization online\. No browser plugins required; each mark in a visualization has a corresponding SVG element, and styling is handled using CSS\.  
  
» First, visit the [D3 gallery](https://github.com/d3/d3/wiki/Gallery) to see some amazing examples and to get a sense of what is possible with this library\.

The latest version is D3 v4 but many tutorials and examples were written for D3 v3\. While the major principles remain the same, there were many syntax and structure related changes\. The new version is not backwards compatible so you should decide in advance which version you want to use\. The [release notes](https://github.com/d3/d3/blob/master/CHANGES.md) provide detailed information about the changes in D3 v4\.

### Learning D3

1.  Learn about the [technology fundamentals for D3\.js](https://uwdata.github.io/d3-tutorials/fundamental.html)  
    If you are not yet familiar with basic web technologies, we recommend you to look it up online \([Learn to Code HTML &amp; CSS](https://learn.shayhowe.com/), [MDN web docs](https://developer.mozilla.org/) or [w3schools](https://w3schools.com/)\)
2.  Read the [Intro to D3](https://square.github.io/intro-to-d3/) and implement your first D3 visualizations
3.  Learn more about [scales](https://medium.com/@mbostock/introducing-d3-scale-61980c51545f)\. Perhaps the most important concept in D3 that helps you to map abstract data to visual variables\.
4.  Follow various [tutorials](https://github.com/d3/d3/wiki/Tutorials), inspect [code examples &amp; live demos](https://bl.ocks.org/mbostock), and create your own D3 visualizations\.
    
    -   Learn how to [draw shapes](https://d3indepth.com/shapes/) in D3 \([d3\-shape](https://medium.com/@mbostock/introducing-d3-shape-73f8367e6d12)\)
    -   Check out the [brush &amp; zoom example](https://bl.ocks.org/mbostock/34f08d5e11952a80609169b7917d4172) to see how focus\+context can be implemented in D3
    -   [Render geographic information](https://d3indepth.com/geographic/)
    -   Create a [force\-directed graph](https://www.puzzlr.org/force-graphs-with-d3/)
    
    *Try out the [Bl\.ock Builder](https://blockbuilder.org/), an online editor for creating and sharing D3 examples\. You can fork a block you like and make modifications or extensions\.*
5.  [Selections](https://github.com/d3/d3-selection) enable us to manipulate individual elements based on our data\. This concept is an essential building block of D3 but at the beginning it might seem a bit confusing\. Read [Thinking with Joins](https://bost.ocks.org/mike/join/) and check out the *General Update Pattern* \([Part 1](https://bl.ocks.org/mbostock/3808218) \| [Part 2](https://bl.ocks.org/mbostock/3808221) \| [Part 3](https://bl.ocks.org/mbostock/3808234)\) and you will easily master D3's *enter*, *update*, and *exit* selections\.
6.  Further tutorials:
    -   [D3 and Canvas in 3 steps](https://medium.freecodecamp.org/d3-and-canvas-in-3-steps-8505c8b27444)
    -   [A responsive D3 example](https://animateddata.co.uk/articles/d3/responsive/) that resizes automatically with your browser window

### D3 Book

[“Interactive Data Visualization for the Web — An Introduction to Designing with D3”](https://alignedleft.com/work/d3-book-2e)  
by Scott Murray \(2nd edition, D3 v4\)  
If you like step\-by\-step guides and if you are more a book type person, Scott Murray's comprehensive introduction to D3 might be an ideal resource\. Code examples accompanying the book are on [Github](https://github.com/alignedleft/d3-book/)

---

### Alternatives to D3

-   [Vega &amp; Vega Lite](https://vega.github.io/)  
    "Vega is a declarative language for creating, saving, and sharing interactive visualization designs\." JSON specifications are parsed by Vega to generate interactive views using either HTML5 Canvas or SVG\.
-   [R](https://www.r-project.org/) \+ [Shiny](https://shiny.rstudio.com/)  
    Shiny is an R package used to generate web applications containing interactive data analysis and visualization elements\. No knowledge of HTML, CSS, JavaScript is required\. Code is written in R\.
-   [ggplot2 for R](https://ggplot2.org/) and [ggplot for Python](https://ggplot.yhathq.com/)  
    Visualization packages for R and Python, based on Wilkinson's [Grammar of Graphics](https://www.springer.com/gp/book/9780387245447)\.

-   [Bokeh](https://bokeh.pydata.org/)  
    If you want to create interactive visualizations with Python, you might want to look at Bokeh as an alternative to [matplotlib](https://matplotlib.org/) or [ggplot](https://ggplot.yhathq.com/) which are mostly used for static visualizations\.
-   [Processing](https://processing.org/) &amp; [p5\.js](https://p5js.org/)  
    Processing is a Java\-based language and software environment that is used extensively for data visualizations \(supports WebGL/OpenGL\)\. [p5\.js](https://p5js.org/) is a JavaScript library based on the same idea of Processing\.
-   [Chart\.js](https://www.chartjs.org/)  
    D3 is a low\-level library that allows you highly flexible, data\-driven modifications of the DOM tree\. However, if you want to create simple charts without much interactivity, you can try [Chart\.js](https://www.chartjs.org/) \(or [NVD3](https://nvd3.org/)\)\.

---

### Geographic Maps

-   [Leaflet](https://leafletjs.com/) — Open source JavaScript library for interactive maps \(e\.g\. alternative to [Google Maps APIs](https://developers.google.com/maps/)\)\. You can combine it with D3 and create additional layers within a Leaflet map\.
-   [Mapbox](https://www.mapbox.com/) — Design \([Mapbox Studio](https://www.mapbox.com/mapbox-studio/)\) and implement interactive maps \(similar to Leaflet\)\. Free plans available\.

## Interactive tools \(non\-programming\)

### Tableau

-   [Tableau Desktop](https://www.tableau.com/academic/students)  
    Windows / Mac OS X application for data analysis and developing interactive visualization dashboards \(free for students, 1 year license\)\.
-   [Tableau Public](https://public.tableau.com/)  
    Allows you to publish Tableau visualizations and dashboards online\.
-   Learn Tableau  
    As a first step, you can watch the [training videos](https://www.tableau.com/learn/training) or look at the examples that are included in the Tableau Desktop software\.

---

### Other tools

-   [Plot\.ly](https://plot.ly/)  
    "Plotly is an online analytics and data visualization tool\. Plotly provides online graphing, analytics, and stats tools for individuals and collaboration, as well as scientific graphing libraries for Python, R, MATLAB, Perl, Julia, Arduino, and REST\." \(Wikipedia\)
-   [RAW Graphs](https://rawgraphs.io/)  
    An online editor provides a fast and easy way to transform JSON or CSV datasets in common visualizations \(based on pre\-defined templates\)\.
-   [Gephi](https://gephi.org/)  
    Desktop application for visualizing and exploring graphs and networks \(Windows / Mac OS / Linux\)\.
-   [Data Wrangler](https://www.trifacta.com/products/wrangler/)  
    Trifacta's Data Wrangler is a desktop application for data cleaning, transformation and interactive visual exploration \(Windows / Mac OS\)\.

## Visualization desgin

### Color

-   [ColorBrewer](https://colorbrewer2.org/)  
    An online tool that helps you to choose effective sequential, diverging and qualitative color schemes\.
-   [Adobe Color](https://color.adobe.com/)  
    Provides color suggestions and lets you design custom color palettes\. Note: Most of the schemes were created for graphic design and not directly for data visualization\.
-   [Viridis &amp; Magma](https://cran.r-project.org/web/packages/viridis/vignettes/intro-to-viridis.html)  
    Color maps for continuous sequential data
-   [Coblis \- Color Blindness Simulator](https://www.color-blindness.com/coblis-color-blindness-simulator/)  
    Load an image and simulate various color vision deficiencies\.

---

### Resources

-   [Visualsingdata](https://www.visualisingdata.com/resources/)
-   [Further resources on our InfoVis group page](https://www.cs.ubc.ca/group/infovis/resources.shtml)

### Case Studies

-   [Dear Data](https://www.dear-data.com/)
-   [Data Sketches](https://www.datasketch.es/)
-   [Makeover Monday](https://www.makeovermonday.co.uk/)
-   [Little of visualisation design](https://www.visualisingdata.com/2016/03/little-visualisation-design/)

### Blogs

-   [Flowingdata](https://flowingdata.com/)
-   [Eagereyes](https://eagereyes.org/)
-   [Data is Beautiful \- Reddit AMAs](https://www.reddit.com/r/dataisbeautiful/search?q=flair%3A%22AMA&amp;restrict_sr=on&amp;sort=relevance&amp;t=all#res-hide-options) \(e\.g\. featuring [Nate Silver](https://www.reddit.com/r/dataisbeautiful/comments/3fwxdm/i_am_nate_silver_editorinchief_of/), [Mike Bostock](https://www.reddit.com/r/dataisbeautiful/comments/3k3if4/hi_im_mike_bostock_creator_of_d3js_and_a_former/), [Hadley Wickham](https://www.reddit.com/r/dataisbeautiful/comments/3mp9r7/im_hadley_wickham_chief_scientist_at_rstudio_and/), [Andy Kirk](https://www.reddit.com/r/dataisbeautiful/comments/71az58/hi_i_am_andy_kirk_editor_of_visualisingdatacom/), \.\.\.\)

### Videos

-   [OpenVis Conf](https://openvisconf.com/#videos) \([2016](https://openvisconf.com/2016/#videos) \| [2015](https://openvisconf.com/2015/)\)
-   [Information\+ Conference](https://informationplusconference.com/)

### Podcasts

-   [Data Stories](https://datastori.es/)

  
  
*Last modified: Oct 16, 2017*