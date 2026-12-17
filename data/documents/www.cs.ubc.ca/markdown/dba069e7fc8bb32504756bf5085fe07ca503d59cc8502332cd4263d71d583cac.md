heading

|  |  |
| --- | --- |
|     **BasicParticipant** | [index](https://www.cs.ubc.ca/~skardan/EMDAT/) c:\\temp\\skardan\\workspace\\python\\emdat\\src\\basicparticipant\.py |

UBC Eye Movement Data Analysys Toolkit  
Created on 2012\-08\-23  
   
@author: skardan

section

- **Row 1**

  - **Cell 1 (colspan 3):**
  
       
    **Modules**

- **Row 2**

  - **Cell 1:**
  
    (empty)
  
  - **Cell 2:**
  
    (empty)
  
  - **Cell 3:**
  
    list
    
    |  |  |  |  |
    | --- | --- | --- | --- |
    | [Participant](https://www.cs.ubc.ca/~skardan/EMDAT/Participant.html) | [Recording](https://www.cs.ubc.ca/~skardan/EMDAT/Recording.html) | [math](https://www.cs.ubc.ca/~skardan/EMDAT/math.html) | [params](https://www.cs.ubc.ca/~skardan/EMDAT/params.html) |

section

- **Row 1**

  - **Cell 1 (colspan 3):**
  
       
    **Classes**

- **Row 2**

  - **Cell 1:**
  
    (empty)
  
  - **Cell 2:**
  
    (empty)
  
  - **Cell 3:**
  
    **[Participant\.Participant](https://www.cs.ubc.ca/~skardan/EMDAT/Participant.html#Participant)**
    
    **[Participant\_Basic](https://www.cs.ubc.ca/~skardan/EMDAT/BasicParticipant.html#Participant_Basic)**
    
    section
    
    - **Row 1**
    
      - **Cell 1 (colspan 3):**
      
           
        class **Participant\_Basic**\([Participant\.Participant](https://www.cs.ubc.ca/~skardan/EMDAT/Participant.html#Participant)\)
    
    - **Row 2**
    
      - **Cell 1 (rowspan 2):**
      
        (empty)
      
      - **Cell 2 (colspan 2):**
      
        This is a sample child class based on the [Participant](https://www.cs.ubc.ca/~skardan/EMDAT/Participant.html#Participant) class that implements all the   
        placeholder methods in the [Participant](https://www.cs.ubc.ca/~skardan/EMDAT/Participant.html#Participant) class for a basic project
    
    - **Row 3**
    
      - **Cell 1:**
      
        (empty)
      
      - **Cell 2:**
      
        Methods defined here:  
        
        **\_\_init\_\_**\(self, pid, eventfile, datafile, fixfile, segfile, log\_time\_offset\=None, aoifile\=None, prune\_length\=None, require\_valid\_segs\=True, auto\_partition\_low\_quality\_segments\=False\)
        
        Inits [Participant\_Basic](https://www.cs.ubc.ca/~skardan/EMDAT/BasicParticipant.html#Participant_Basic) class  
        Args:  
            pid: [Participant](https://www.cs.ubc.ca/~skardan/EMDAT/Participant.html#Participant) id  
              
            eventfile: a string containing the name of the "Event\-Data\.tsv" file for this participant  
              
            datafile: a string containing the name of the "all\-Data\.tsv" file for this participant  
              
            fixfile: a string containing the name of the "Fixation\-Data\.tsv" file for this participant  
              
            segfile: a string containing the name of the '\.seg' file for this participant  
              
            log\_time\_offset: If not None, an integer indicating the time offset between the   
                external log file and eye tracking logs  
              
            aoifile: If not None, a string conatining the name of the '\.aoi' file   
                with definitions of the "AOI"s\.  
              
            prune\_length: If not None, an integer that specifies the time   
                interval \(in ms\) from the begining of each Segment in which  
                samples are considered in calculations\.  This can be used if,   
                for example, you only wish to consider data in the first   
                1000 ms of each Segment\. In this case \(prune\_length \= 1000\),  
                all data beyond the first 1000ms of the start of the "Segment"s  
                will be disregarded\.  
                  
            auto\_partition\_low\_quality\_segments: a boolean indicating whether EMDAT should   
                split the "Segment"s which have low sample quality, into two new   
                sub "Segment"s discarding the largest gap of invalid samples\.  
              
        Yields:  
            a [Participant](https://www.cs.ubc.ca/~skardan/EMDAT/Participant.html#Participant) object
        
        **is\_valid**\(self, threshold\=None\)
        
        Determines if the samples for this [Participant](https://www.cs.ubc.ca/~skardan/EMDAT/Participant.html#Participant) meets the validity threshold  
           
        Args:  
            threshold: if not None, the threshold value that should be used for the   
                validity criterion  
                  
        Returns:  
            True or False
        
        ---
        
        Methods inherited from [Participant\.Participant](https://www.cs.ubc.ca/~skardan/EMDAT/Participant.html#Participant):  
        
        **export\_features**\(self, featurelist\=None, aoifeaturelist\=None, aoifeaturelabels\=None, id\_prefix\=False, require\_valid\=True\)
        
        Returns feature names and their values for this [Participant](https://www.cs.ubc.ca/~skardan/EMDAT/Participant.html#Participant)  
           
        Args:  
            featurelist: if not None, a list of strings containing the name of the features to be  
                returned  
              
            aoifeaturelist: if not None, a list of features to be returned for each of the "AOI"s\.   
            aoifeaturelabels: if not None, a list of AOI related features to be returned\.  
            \*Note: while aoifeaturelist is a subset of features that will be returned for all   
            "AOI"s, aoifeaturelabels contains the exact AOI feature name, i\.e\., a feature  
            of the form: \[AOI name\]\_\[feature name\]  
            For example for an AOI called 'graph', aoifeaturelabels may contain 'graph\_fixationrate'    
           
            id\_prefix: a boolean determining if the method should also export the participant id   
              
            require\_valid: a boolean determining if only valid segments should be used when  
            calculating the features\. default \= True  
              
        Returns:  
            featnames: a list of feature names sorted alphabetically  
            featvals: a corresponding list of feature values  
            e\.g\.  
            featnames \= \['fixationrate', 'length', 'meanabspathangles'\]  
            featvals  \= \[0\.00268522882294', '1529851', '1\.60354714212'\]
        
        **export\_features\_tsv**\(self, featurelist\=None, aoifeaturelist\=None, id\_prefix\=False, require\_valid\=True\)
        
        Returns feature names and their values for this [Participant](https://www.cs.ubc.ca/~skardan/EMDAT/Participant.html#Participant) in a tab separated format  
           
        Args:  
            featurelist: if not None, a list of strings containing the name of the features to be  
                returned  
              
            aoifeaturelist: if not None, a list of features to be returned for each of the "AOI"s\.   
           
            id\_prefix: a boolean determining if the method should also export the participant id\.  
               
              
            require\_valid: a boolean determining if only valid segments should be used when  
            calculating the features\. default \= True  
              
        Returns:  
            A two\-line string with the first line having the feature names sorted alphabetically  
            and separated by a tab '/t', and the second line containing the corresponding values  
            separated by a tab '/t'  
            For example:  
            fixationrate    length    meanabspathangles  
            0\.00268522882294    1529851    1\.60354714212
        
        **invalid\_segments**\(self\)
        
        Returns a list of invalid segments in this particiapnt's eye gaze data  
              
        Returns:  
            a list of "Segment ids" of invalid Segments in this particiapnt's eye gaze data
        
        **print\_**\(self\)
        
        Outputs all feature names and their values for this [Participant](https://www.cs.ubc.ca/~skardan/EMDAT/Participant.html#Participant) to the console
        
        **valid\_segments**\(self\)
        
        Returns a list of valid segments in this particiapnt's eye gaze data  
              
        Returns:  
            a list of "Segment ids" of invalid Segments in this particiapnt's eye gaze data

section

- **Row 1**

  - **Cell 1 (colspan 3):**
  
       
    **Functions**

- **Row 2**

  - **Cell 1:**
  
    (empty)
  
  - **Cell 2:**
  
    (empty)
  
  - **Cell 3:**
  
    **ceil**\(\.\.\.\)
    
    [ceil](https://www.cs.ubc.ca/~skardan/EMDAT/BasicParticipant.html#-ceil)\(x\)  
       
    Return the ceiling of x as a float\.  
    This is the smallest integral value &gt;\= x\.
    
    **floor**\(\.\.\.\)
    
    [floor](https://www.cs.ubc.ca/~skardan/EMDAT/BasicParticipant.html#-floor)\(x\)  
       
    Return the floor of x as a float\.  
    This is the largest integral value &lt;\= x\.
    
    **partition\_Basic**\(segfile\)
    
    Generates the scenelist based on a \.seg file  
       
    Args:  
        segfile: a string containing the name of the '\.seg' file  
       
    Returns:  
        a dict with scid as the key and tuples of \(segid, start , end\) for segments that belong to  
            that scene as value  
        an integer determining the number of segments
    
    **read\_events**\(evfile\)
    
    Returns a list of Event objects read from an 'Event\-Data\.tsv' file\.  
       
    Args:  
        evfile: a string containing the name of the 'Event\-Data\.tsv' file exported by   
            Tobii software  
       
    Returns:  
        a list of Event objects
    
    **read\_participants\_Basic**\(datadir, user\_list, pids, prune\_length\=None, aoifile\=None, log\_time\_offsets\=None, require\_valid\_segs\=True, auto\_partition\_low\_quality\_segments\=False\)