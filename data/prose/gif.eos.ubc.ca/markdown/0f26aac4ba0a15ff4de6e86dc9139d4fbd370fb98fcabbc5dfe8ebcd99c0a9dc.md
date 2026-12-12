# **Overview**

**This page contains basic tensor mesh utilities and some GUIs for interacting with UBC\-GIF modeling codes\. The following utilities can be downloaded from this page:**

[2D models/meshes](https://gif.eos.ubc.ca/index%2Ephp/software/utility_programs#2DmodelsMeshes) \| [3D models/meshes](https://gif.eos.ubc.ca/index%2Ephp/software/utility_programs#3DmodelsMeshes) \| [MAG3D and GRAV3D](https://gif.eos.ubc.ca/index%2Ephp/software/utility_programs#mag3d) \| [DCIP2D](https://gif.eos.ubc.ca/index%2Ephp/software/utility_programs#dcip2d) \| [EM1DFM](https://gif.eos.ubc.ca/index%2Ephp/software/utility_programs#em1dfm) \| [EM1DTM](https://gif.eos.ubc.ca/index%2Ephp/software/utility_programs#em1dtm) \| [MTZ3Dinv](https://gif.eos.ubc.ca/index%2Ephp/software/utility_programs#mtz3dinv)

**THE ACTUAL MODELING CODES ARE NOT DOWNLOADED HERE\. MODELING CODES ARE ONLY AVAILABLE THROUGH COMMERCIAL OR ACADEMIC LICENSES\!**

# **Distribution Policy**

The below utility programs \(and UBC\-GIF graphical user interfaces\) are freely available\. These are NOT the inversion or modelling programs \- they are provided to assist with running the forward modelling and inversion codes, and with inspecting data and models\. Industry standard outputs can not be produced, nor are the codes designed for managing geophysical data sets or for doing other forms of data processing\. Please see the page on [licensing](https://gif.eos.ubc.ca/software/licenses) of inversion and forward modelling [codes](https://gif.eos.ubc.ca/software/main_programs)\. In short:

-   All programs are copyright protected as indicted in the Help menu, About option of each program\. They are freely available, BUT CODES MUST NOT BE RE\-DISTRIBUTED\.
-   These programs are not guaranteed in any way\.
-   We can not provide support for their use\.
-   Source code is NOT available\.
-   Utilities and documentation will be upgraded periodically without announcement so please check back occasionally for newer versions\.

## Utility installation notes

-   Any graphical utilities are written for the Windows operating system\.
-   Utility programs are provided in zipped archives via links in the table below\.
-   Each utility code is a single executable program for the Windows operating system\.
-   To install, simply extract the executable programs from the archive and place them in a suitable subdirectory of your hard drive\.
-   All UBC\-GIF programs that are expected to work together \(forward modelling, inversion, and graphical utilities\) must reside within the same sub\-directory\.
-   Note that only UBC\-GIF input and output file formats are supported; see relevant documentation located on the pages of each main code\.

## **Tidbits of useful information**

-   The version of licensed code \(or the build date of utilities\) can be found in the program's *Help* menu, *About* option\.
-   Utility codes may be updated\. Only the most recent versions will be available\.
-   No provisions are included for "industry standard" hard copy output\. However, all images can be saved as bitmaps to the Windows clip\-board for pasting into documents\.
-   We are interested in your comments \(good or bad\) with respect to the forward modelling, inversion, or utility codes\. Not all suggestions provided by users can be implemented, but we will consider suggestions as codes get upgraded\. You can pass these along via email\.
-   For frequently asked questions, and good advice, see the [FAQ](https://gif.eos.ubc.ca/software/faq) page\.

---

## **2D Models and Meshes**

-   ### Create a cell\-centred file with x,z, and values of a 2D model \(mod2xyz: [x86](https://drive.usercontent.google.com/download?id=1zNTqHIvtD074kDYte-H09DsQUTQOvPH8&amp;export=download&amp;confirm=t)\)
    
    -   Description: A command line utility for converting 2D model and mesh files into a single XYZ file with model cell values located at the centres of cell locations\.
    -   Usage: `mod2xyz meshFile modelFile outfile.xyz`
    -   Help: `mod2xyz`
-   ### Create a 2D model from blocks \(blk2cell: [x86](https://drive.usercontent.google.com/download?id=1I38S5HGlnk0oBOc5FaTKjgwD1OmHi8lQ&amp;export=download&amp;confirm=t) [x64](https://drive.usercontent.google.com/download?id=1XeBBEs34iKuSiECjGLw8gpD4YwczHerU&amp;export=download&amp;confirm=t)\)
    
    -   Description: A command line utility to creates a 2D model with *n* number of blocks in a constant background from an input file\.
    -   Usage: `blk2cell meshFile blk2cell.inp outModel`
    -   Help: `blk2cell -inp`
-   ### Smooth the model \(smooth2d: [x86](https://drive.usercontent.google.com/download?id=1e2gKt8_Urp9LTv6jca5G9rnpvle3YTnk&amp;export=download&amp;confirm=t) [x64](https://drive.usercontent.google.com/download?id=1gbPb6e4f87CA2Au5QjpO3M8Lfa3lvcSh&amp;export=download&amp;confirm=t)\)
    
    -   Description: Make a 2D model smoother by assigning each cell the average of 3x3 cells that surround it\. Cycles is the number of times the smoothing will be performed\.
    -   Usage: `smooth2d mesh inModel outModel cycles`
    -   Help: `smooth2d`
-   ### Create a weights file from topography and/or and input model \(find\_edges: [x86](https://drive.usercontent.google.com/download?id=1YWfg2NzLGGyUy68mVBcBr6_L6hXAVY8Z&amp;export=download&amp;confirm=t) [x64](https://drive.usercontent.google.com/download?id=1xwFq-SowI2BYbMqj21HNElTWhCxu1z6v&amp;export=download&amp;confirm=t)\)
    
    -   Description: Create a weights file for a 2D model\. 
    -   Usage: `find_edges inputFile`
    -   Help: `find_edges`

---

## **3D Models and Meshes**

-   ### View meshes and models \(meshTools3d: [x86](https://drive.usercontent.google.com/download?id=1ReZgM6Yy3nqJ_JseBcWJaEXvLBmM2akl&amp;export=download&amp;confirm=t) [x64](https://drive.usercontent.google.com/download?id=1-sbzV-ts9QTqpHTAt0Q8g95WS8-cMT5P&amp;export=download&amp;confirm=t)\)
    
    -   Description: For viewing 3D models that are represented by a rectangular mesh in the UBC\-GIF format, with optional topography\. Functions include mesh construction, display via slices \(in either dimension or diagonally\) and isosurfaces \(positive or negative\), overlay of surface data as a transparent colour contour map, rotation, animation of views, block model construction, and \(if forward codes are licensed and pathed\) calling of forward 3D magnetics or 3D gravity codes\. 
    -   Usage \(one model\): `meshTools3d "meshFile" "modelFile" [\log] [\octree] [\NOBANNER]`
    -   Usage \(two models\): `meshTools3d "meshFile" "modelFile++modelFile" [\log] [\mod2log] [\octree] [\NOBANNER]`
    -   Help: Open meshTools3d and look under the *Help* menu\.
-   ### Create a cell\-centred file with x,y,z, and values of a 3D model \(mod2xyzval: [x86](https://drive.usercontent.google.com/download?id=1Wf0wyvKZDuUxKewQ6HyI0K1nT-rmtnWX&amp;export=download&amp;confirm=t) [x64](https://drive.usercontent.google.com/download?id=1QvQT1bIg5Cjnxy_J5ExpZ4xlrxFidkfC&amp;export=download&amp;confirm=t)\)
    
    -   Description: A command line utility used to convert a 3D model file into a file in XYZVal format that can be input into users' plotting utilities\. The XYZVal file has four columns \(x,y,z,v\), where *x*, *y*, and *z* is the centre of the cell and *v* is the property value of the corresponding cell\.
    -   Usage: `mod2xyzval mesh model file.xyz`
    -   Help: `mod2xyzval`
-   ### Create a 3D model from blocks \(blk3cell: [x86](https://drive.usercontent.google.com/download?id=11-bsUXNtfS0mEoLyKu6xYZSGKBPhnw7c&amp;export=download&amp;confirm=t) [x64](https://drive.usercontent.google.com/download?id=1S2wuG2OEbwIuHHSXV5IgQeslIVaMoCCe&amp;export=download&amp;confirm=t)\)
    
    -   Description: A command line utility to creates a 3D model with *n* number of blocks in a constant background from an input file\.
    -   Usage: `blk3cell mesh blk3cell.inp outModel`
    -   Help: `blk3cell`
-   ### Interpolate models from one mesh to another \(interpolate\_model: [x86](https://drive.usercontent.google.com/download?id=1H1OxXLSH8XdBCYandcanKExe82DxDEuI&amp;export=download&amp;confirm=t) [x64](https://drive.usercontent.google.com/download?id=10Uy1qn9VTTXWw-3dIq9i2-622YD5yuLL&amp;export=download&amp;confirm=t)\)
    
    -   Description: This command line utility interpolates a model on one 3D mesh onto a second 3D mesh\. The user has the choice between smooth  \(SMOOTH\) interpolation or blocky interpolation \(NOT\_SMOOTH\) and topography is optional\.  The interpolation can be done in either log domain \(LOG\), or linear \(LIN\)\.
    -   Usage: `interpolate_model inMesh1 inMesh2 inModel outModel SMOOTH|NOT_SMOOTH LOG|LIN [topo]`
    -   Help: `interpolate_model`

---

## **MAG3D and GRAV3D Utility Codes**

-   ### Gravity/magnetics data viewer \(gm\-data\-viewer: [x86](https://drive.usercontent.google.com/download?id=10lUDpCPjScXK-M-S6rBx5nGCyoRelmyF&amp;export=download&amp;confirm=t) [x64](https://drive.usercontent.google.com/download?id=1Q3z8phC0Au2SO-9oa_KwjLf0bCODcD8I&amp;export=download&amp;confirm=t)\)
    
    -   Description: View magnetic data \(in GIF format\) as colour contour plots and create a line profile display in any direction from the map\. Also can add noise or assigns errors to data\. NOTE: This is the same program found in under the GRAV3D utility codes below \(works for both magnetics and gravity\)\.
    -   Usage: `gm-data-viewer dataFile [/pre or fileName]`
    -   Help: Open gm\-data\-viewer and look under the *Help* menu\.
-   ## PF3DGUI \(Windows only\):
    
    -   A GUI to aid user in simulating and inverting potential fields data with MAG3D or GRAV3D v6\.0 and later\.
    -   Download:
        -   [PF3DGUI installer](https://drive.google.com/file/d/1EVqsmtSTSa3N4fG64fdrQgfJSBiyRb9P/view?usp=sharing): executable which can be run to automatically install PF3DGUI and pin to start menu\.
        -   [PF3DGUI files](https://drive.google.com/file/d/1P0KEo4klrQ_pEMTkSd1BHpmFP0VwprbK/view?usp=sharing): in the off\-chance the installer is unsuccessful, you may download the program files using this link and run the program PF3DGUI\.exe from the home directory\.
-   ## Legacy Executables
    

These utilities are compatible with older versions of MAG3D and GRAV3D, and are not longer actively maintained\.

-   #### MAG3D v5\.0 GUI \(Windows/Linux: [x64](https://owncloud.eoas.ubc.ca/s/kL9GPwcXqW4XqjN/download)\)
    
    -   Description: GUI to aid users in using MAG3D v5\.0\. Double click on the exectuble \.jar file in Windows or run through java in linux \(see usage below\)\. The user should have an updated version of Java \(1\.7\)\. Click [here](http://www.java.com/en/download/installed.jsp) to see if you need to update your Java\. Does not work on previous versions of MAG3D\.
    -   Linux usage: `java -jar mag3d-gui.jar`
-   #### MAG3D v6\.0 GUI \(Windows/Linux: [x64](https://drive.google.com/file/d/1Suo2D8Oaf8PeiTrE7g5UhDiVwVXa8pg3/view?usp=sharing)\)
    
    -   Description: GUI to aid users in using MAG3D v6\.0\. Double click on the exectuble \.jar file in Windows or run through java in linux \(see usage below\)\. The user should have an updated version of Java \(1\.7\)\. Click [here](http://www.java.com/en/download/installed.jsp) to see if you need to update your Java\. Does not work on previous versions of MAG3D\.
    -   Linux usage: `java -jar mag3d-gui.jar`
-   #### GRAV3D v5\.0 GUI \(Windows/Linux: [x64](https://owncloud.eoas.ubc.ca/s/SsNdRNZQeoBYGPm/download)\)
    
    -   Description: GUI to aid users in using GRAV3D v5\.0\. Double click on the exectuble \.jar file in Windows or run through java in linux \(see usage below\)\. The user should have an updated version of Java \(1\.7\)\. Click [here](http://www.java.com/en/download/installed.jsp) to see if you need to update your Java\. Does not work on previous versions of GRAV3D\.
    -   Linux usage: `java -jar grav3d-gui.jar`
-   #### GRAV3D v6\.0 GUI \(Windows/Linux: [x64](https://drive.google.com/file/d/1ZHBg1g1QMsbCRt18gCgnazU9TotyEahT/view?usp=sharing)\)
    
    -   Description: GUI to aid users in using GRAV3D v6\.0\. Double click on the exectuble \.jar file in Windows or run through java in linux \(see usage below\)\. The user should have an updated version of Java \(1\.7\)\. Click [here](http://www.java.com/en/download/installed.jsp) to see if you need to update your Java\. Does not work on previous versions of GRAV3D\.
    -   Linux usage: `java -jar grav3d-gui.jar`

---

## **DCIP2D Utility Codes**

-   ### DCIP2D v5\.0 GUI \(Windows/Linux: [x64](https://drive.google.com/file/d/1G02a0iZVx9r8E-eHc8MG-tyvxhlaVIO0/view?usp=sharing)\)
    
    -   Description: GUI to aid users in using DCIP2D v5\.0 \(e\.g\., works for both ipinv2d and dcinv2d\)\. Double click on the exectuble \.jar file in Windows or run through java in linux \(see usage below\)\. The user should have an updated version of Java \(1\.7\)\. Click [here](http://www.java.com/en/download/installed.jsp) to see if you need to update your Java\. NOTE: Does not work on previous versions of DCIP2D\.
    -   Linux usage: `java -jar dcip2d-gui.jar`
-   ### Download all the DCIP2D v5\.0 utilities \([x86](https://drive.google.com/file/d/1yTRh_NW9q-uCRcItDLe6nadmRrRSV5Kn/view?usp=sharing) [x64](https://drive.google.com/file/d/1FovzTqYJ-2G9RxpC4YevRLGl_ZE34PTj/view?usp=sharing)\)
    
    -   Description: Contains the following executables \(also found on this page\): smooth2d, obsnois, find\_edges, dcip2d\-model\-viewer, dcip2d\-model\-maker, dcip2d\-data\-viewer, and blk2cell\.
-   ### Data viewer \(dcip2d\-data\-viewer: [x86](https://drive.google.com/file/d/11ONhLnHtRN1GSQKJ03frBH6P1bf8tBIp/view?usp=sharing) [x64](https://drive.google.com/file/d/1I8ozIv9swh838ekSXA8igjHHj-Gz78SM/view?usp=sharing)\)
    
    -   Description: Displays observed data as a pseudosection and optionally a second pseudosection representing either the predicted data, the data error map, or the difference between observed and predicted data normalized by standard deviation\. The image can be adjusted or copied and data errors can be specified globally or individually\. The usage is below\. The topography file, if given, must be surrounded by quotation marks\. The "/pre" options loads the file *ipinv3d\.pre* or *dcinv3d\.pre*\.
    -   Usage DC: `dcip2d-data-viewer dataFile  /dc  [/topo="topoFile"]  [/pre]`
    -   Usage IP: `dcip2d-data-viewer dataFile  /ip  [/topo="topoFile"]  [/pre]`
    -   Help: Open dcip2d\-data\-viewer and look under the *Help* menu\.
-   ### Model viewer \(dcip2d\-model\-viewer: [x86](https://drive.google.com/file/d/14x7lzvw1k41F3CmU0B7-tSWkqxw9kPWo/view?usp=sharing) [x64](https://drive.google.com/file/d/1tTODjI9wS7F6DgHIu5jZgm7CW77bpurN/view?usp=sharing)\)
    
    -   Description: Displays models of the earth recovered by the DCIP2D inversion process and optionally a graph of the convergence behaviour of the process\. The image can be manipulated, or copied, but there are no options for editing these results\. The optional "/conv" command loads the convergence curves from *dcinv3d\.out* or *ipinv3d\.out*\.
    -   Usage: `dcip2d-model-viewer meshFile modelFile [/ip]  [/conv]`
    -   Help: Open dcip2d\-model\-viewer and look under the *Help* menu\.
-   ### Model maker \(dcip2d\-model\-maker: [x86](https://drive.google.com/file/d/15TjJmuLlA-nno4B9rMlaXi_mUClXNnPJ/view?usp=sharing) [x64](https://drive.google.com/file/d/1Bm20KfJPJpCuHhW5xdMNCigBy9NXKQO_/view?usp=sharing)\)
    
    -   Description: A dialogue appears when first started\. These parameters define the model space \(x1 \= left edge, x2 \= right edge, depth, log of the background conductivity in mS/m, background chargeability in your chosen units\.\) Spatial dimensions are in any units you like, but the resulting resistivities etc\. will be in the same units \(e\.g\., dimensions in feet will result in resistivities of Ohm\-feet\)\. Consequently, it is advisable to use metres\.
    -   Usage: `dcip2d-model-maker`
    -   Help: Open dcip2d\-model\-viewer and look under the *Help* menu\.
-   ### Add noise or assign standard deviations \(obsnois: [x86](https://drive.google.com/file/d/1aNj8798rQJni6Uq7kGjn4Ny3rfXroPGy/view?usp=sharing) [x64](https://drive.google.com/file/d/12sGzrD9vI5or8rR04Yzc_2aK1bxiR3ph/view?usp=sharing)\)
    
    -   Description: Assigns standard deviations and optionally contaminate the data with Gaussian noise\. The file type must be specified using LOC\_X \(no z\-column in file\) or LOC\_XZ \(contains z column\)\. The user has the choice of ADD\_SD \(add the standard deviation column\) or ADD\_NOISE \(contaminate the data with Gaussian noise and adds a standard deviation column\)\. The standard deviation is calculated by sd \= abs\(data\)\*percent \+ floor\. The noisy data is contaminated by newData \= data \+ sd\*r where r is a random Gaussian value\. The percent value is a fraction \(e\.g\., 5% is 0\.05\)\.
    -   Usage: `obsnois inFile outFile percent floor [LOC_X | LOC_XZ] [ADD_NOISE | ADD_SD]`
    -   Help: `obsnois`

---

## **EM1DFM Utility Codes**

-   ### Inversion GUI \(EM1DFMgui: [x86](https://drive.google.com/file/d/1qMMV0Q7NXHoTaMcwlS-1BbKhpEE6dCNi/view?usp=sharing)\)
    
    -   Description: A graphical user interface \(GUI\) designed to aid the user in carrying out 1D frequency\-domain electromagnetic inversions with em1dfm\.
    -   Usage: `em1dgui`
    -   Help: Open em1dgui and look under the *Help* menu\.
-   ### Conversion of data file from columns to EM1DFM observations file \(lodi: [x86](https://drive.google.com/file/d/1gRFh7BkZxGu1fcT0NEqvD5n7ZqU5N3aT/view?usp=sharing)\)
    
    -   Description: Takes a data file formatted with the data for each sounding location on a single line with each column a datum at a different frequency or transmitter\-receiver combination\. The name of the control file MUST be "lodi\.in"\.
    -   Usage: `lodi [lodi.in]`
    -   Help: [PDF](https://gif.eos.ubc.ca/sites/default/files/lodiManual.pdf) \(42 KB\)
-   ### Conversion of EM1DFM observations file to data file \(noci: [x86](https://drive.google.com/file/d/1ETlMbwMNu0dabcYggOlreqVkOM7fwRHN/view?usp=sharing)\)
    
    -   Description: Converts a predicted data file \(and an observations file, but ignoring the uncertainty information\) from program EM1DFM into a formatted with the data for each sounding location on a single line with each column a datum at a different frequency or transmitter\-receiver combination\. The name of the columns file is hard\-wired to be "noci\.out"\.
    -   Usage: `noci dataFile`
    -   Help: No documentation is provided for this utility 
-   ### Conversion of the inversion output into a 3D model file \(em1d3d: [x86](https://drive.google.com/file/d/1xaD_ORcWFFb9bM6ZuZsCegCPVZdHRlYm/view?usp=sharing)\)
    
    -   Description: Takes an EM1DFM output file that has soundings gathered at many locations over an area, and uses the 1D results to build a 3D volume with pohysical properties interpolated onto a 3D mesh that can be viewed using MeshTools3D\. The usage is below\. The dx and dy are cell widths of the mesh\. The optional "1" is a flag to use a log scale\.
    -   Usage: `em1d3d inFile outFile dx dy [1]`
    -   Help: `em1d3d`

---

## **EM1DTM Utility Codes**

-   ### Inversion GUI \(EM1DTMgui: [x86](https://drive.google.com/file/d/136mOTUAYCY21r3eXCttb1876riBkyO0c/view?usp=sharing)\)
    
    -   Description: A graphical user interface \(GUI\) designed to aid the user in carrying out 1D frequency\-domain electromagnetic inversions with em1dfm\.
    -   Usage: `EM1DTMgui`
    -   Help: Open em1dgui and look under the *Help* menu\.
-   ### xyz2td1d\.exe \([x86](https://drive.google.com/file/d/1xIzhkNyo6FHOqBm8C_N6wtjo5HAEakQr/view?usp=sharing)\)
    
    -   Description: Takes an XYZ\-columns\-like data file formatted with the data for each sounding location on a single line of the file and with each column a datum at a different delay time or receiver orientation/location and produces a file appropriate for input to program EM1DTM\.
    -   Help: see page 37 of the [manual](https://gif.eos.ubc.ca/sites/default/files/EM1DTM_manual.pdf)\.

---

## **MTZ3Dinv Utility Codes**

-   ### Inversion GUI \(MTZ3D\-gui: [x86](https://drive.google.com/file/d/1H3XsDCdgYUDc86VlhortobZ8q-zvHGqo/view?usp=sharing) [x64](https://drive.google.com/file/d/1haBhmSvrXhHJnH-rRYgaYhjkTc97mArN/view?usp=sharing)\)
    
    -   Description: A graphical user interface \(GUI\) designed to aid the user in carrying out 3D magnetotelluric inversions with mtz3dinv\.
    -   Usage:  `MTZ3D-gui`
    -   Help: Open mtz3dinvgui and look under the *Help* menu\.