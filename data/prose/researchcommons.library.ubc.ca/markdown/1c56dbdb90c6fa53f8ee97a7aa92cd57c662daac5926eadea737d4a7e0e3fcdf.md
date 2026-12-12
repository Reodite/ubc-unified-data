### The world of data at your fingertips

[Three students sit at a computer with Geodisy on the screen\. One student is showing the other two how to use the software and is smiling\. The two other students have their back to the camera\.](https://research-commons-2019.sites.olt.ubc.ca/files/2020/06/ResearchCommons-Geodisy-feature_900x300.jpg)

### What is Geodisy?

**Find research data visually, spatially, and quickly\.**

Research data can be hard to find, and even harder if you’re researching a specific *place*\. **Geodisy** changes that, giving you a window into the world of research data with map\-based tools familiar to everyone\. Search by place name, or by drawing a box around your area of interest\. The world of research data is yours to discover\. ****Geodisy**** is the software that enables you to do just that\.

### Why use Geodisy?

Data, and in particular research data, has always been difficult to find\. Keywords can be hit\-or\-miss, and text\-based descriptions don’t *show* you where your place of interest lies\. **Geodisy** changes that, showing you *where*, not just *what*\.

If you are running a research\-data repository based on [Dataverse](https://dataverse.org/), **Geodisy** will take your repository’s data, search for geospatial metadata and files, and copy them to a new system that allows for visual searching\. Your original data and search methods are untouched; you have the benefit of both\.

### Who uses Geodisy?

**People**  
Anyone interested in finding research data using location information or by demarcating a search area directly on a map–including researchers, students, journalists, etc\.–will benefit from **Geodisy**’s search tools\.

**Institutions**  
**Geodisy**‘s first user is [FRDR](https://www.frdr.ca/repo/), Canada’s Federated Research Data Repository, which utilizes the software for the quick and easy discovery of Canadian research data\. *Anyone* with the available infrastructure can plug in **Geodisy** and make a compatible repository more discoverable\.

### How does Geodisy work?

**Geodisy** is a separate server\-software component that examines metadata, such as the study records for research data and any associated data\. If **Geodisy** finds spatial data, metadata and data are harvested, then normalized to have the same geospatial metadata standard\. Afterward, both data and metadata are injected into a geospatial data server and a viewer/search component\.

**Geodisy** consists of middleware \(a piece of software living on a server, not directly accessible to end users\) that:

1.  Harvests data and metadata from a repository \(initially Dataverse\)

3.  Cleans and normalizes metadata and data found in study records

5.  Creates bounding boxes for datasets, if applicable, and reads geometry from compatible files, such as shapefiles

7.  Injects bounding\-box data and/or geospatial data into a geospatial server, in this case, [Open Geoserver](http://geoserver.org/)

9.  Presents a visual search, in the form of a [Geoblacklight](https://geoblacklight.org/) front end

### Where is the software?

##### **Geodisy is open source**

All of the software you need will be free and open source \(FOSS\)\. The **Geodisy** middleware component is available to download, or “fork”, from [GitHub](https://github.com/ubc-library/geodisy/blob/master/Documentation/index.md)\. In addition to **Geodisy**, you will need:

1.  A **[Dataverse](https://dataverse.org/) repository** \(to harvest from\)

3.  [**Open Geoserver**](http://geoserver.org/) \(to house your data\)

5.  [**Geoblacklight**](https://geoblacklight.org/) \(so users can search\)

### Where can I see Geodisy in action?

Try searching yourself\. See it in action at [geo\.frdr\-dfdr\.ca](https://geo.frdr-dfdr.ca/)\.

### Where can I find documentation?

**Geodisy** documentation is available in our [GitHub repository](https://github.com/ubc-library/geodisy/blob/master/Documentation/index.md)\.

### The Team

#### **Core Project Team \(UBC\)**

- **Row 1**

  - **Cell 1:**
  
    **Eugene Barsky**
  
  - **Cell 2:**
  
    Principal Investigator
  
  - **Cell 3:**
  
    (empty)

- **Row 2**

  - **Cell 1:**
  
    **Paul Dante**
  
  - **Cell 2:**
  
    Software Developer
  
  - **Cell 3:**
  
    (empty)

- **Row 3**

  - **Cell 1:**
  
    **Edith Domingue**
  
  - **Cell 2:**
  
    Advanced Research Computing \(ARC\) Client Services Manager
  
  - **Cell 3:**
  
    (empty)

- **Row 4**

  - **Cell 1:**
  
    **Mark Goodwin**
  
  - **Cell 2:**
  
    Geospatial Metadata Coordinator
  
  - **Cell 3:**
  
    (empty)

- **Row 5**

  - **Cell 1:**
  
    **Tang Lee**
  
  - **Cell 2:**
  
    Project Manager
  
  - **Cell 3:**
  
    (empty)

- **Row 6**

  - **Cell 1:**
  
    **Paul Lesack**
  
  - **Cell 2:**
  
    Co\-Principal Investigator
  
  - **Cell 3:**
  
    (empty)

- **Row 7**

  - **Cell 1:**
  
    **Evan Thornberry**
  
  - **Cell 2:**
  
    Co\-Principal Investigator

#### **Project Partners**

- **Row 1**

  - **Cell 1:**
  
    **Jason Brodeur**
  
  - **Cell 2:**
  
    McMaster University
  
  - **Cell 3:**
  
    (empty)

- **Row 2**

  - **Cell 1:**
  
    **Marcel Fortin**
  
  - **Cell 2:**
  
    University of Toronto
  
  - **Cell 3:**
  
    (empty)

- **Row 3**

  - **Cell 1:**
  
    **Alex Garnett**
  
  - **Cell 2:**
  
    Simon Fraser University
  
  - **Cell 3:**
  
    (empty)

- **Row 4**

  - **Cell 1:**
  
    **Amber Leahey**
  
  - **Cell 2:**
  
    Scholars Portal
  
  - **Cell 3:**
  
    (empty)

- **Row 5**

  - **Cell 1:**
  
    **Joel Farthing**
  
  - **Cell 2:**
  
    University of Saskatchewan
  
  - **Cell 3:**
  
    (empty)

- **Row 6**

  - **Cell 1:**
  
    **Venkat Mahadevan**
  
  - **Cell 2:**
  
    UBC Advanced Research Computing \(ARC\)
  
  - **Cell 3:**
  
    (empty)

- **Row 7**

  - **Cell 1:**
  
    **Todd Trann**
  
  - **Cell 2:**
  
    University of Saskatchewan
  
  - **Cell 3:**
  
    (empty)

- **Row 8**

  - **Cell 1:**
  
    **Lee Wilson**
  
  - **Cell 2:**
  
    Portage Network

#### *None of this would be possible without our grant \(RDM\-059\) from [CANARIE](https://www.canarie.ca/), to whom we extend our thanks\.*

### Geodisy in the news

[UBC Library Research Commons launches open\-source, geospatial data\-discovery tool](https://about.library.ubc.ca/2020/04/29/the-ubc-library-research-commons-launches-open-source-geospatial-data-discovery-tool/)

### Learn about Geodisy – Phase 2

[Geodisy – Phase 2](https://researchcommons.library.ubc.ca/geodisy-phase-2/)

### Learn more about Geodisy

Look for us on [Twitter](https://twitter.com/)\! **\#geodisy**

We are happy to chat\. Contact the **Geodisy** **PI** at [eugene\.barsky@ubc\.ca](mailto:eugene.barsky@ubc.ca)