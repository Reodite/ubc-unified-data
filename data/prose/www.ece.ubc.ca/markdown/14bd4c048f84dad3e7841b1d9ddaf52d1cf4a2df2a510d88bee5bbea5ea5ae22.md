## Home

[Image](https://people.ece.ubc.ca/~jasony/images/headshot_small.jpg)

### Welcome to Jason Yu's Webpage

I am a Masters of Applied Science \(MASc\) student in the System\-On\-Chip \(SoC\) Lab at University of British Columbia \(UBC\) in Vancouver, Canada\. My supervisor is [Dr\. Guy Lemieux](http://www.ece.ubc.ca/~lemieux/)\. I am currently a Systems Engineer at Intel of Canada in Vancouver\. I am graduating in November 2008\!

I graduated with Bachelors of Applied Sciences in Electronics Engineering from Simon Fraser University \(SFU\), also in Vancouver, in 2005 with First Class Honours\. I still proudly wear my SFU hoodie around UBC campus :\)

### Research

This is what this page is mainly about\. My MASc research project is the design and implementation of a soft\-core vector processor for the Altera Stratix III FPGA family\. The processor uses the Altera Nios II instruction set, plus vector extensions developed by me\!

A vector processor is an array of parallel processors that execute the same operation at a time\. It is relatively easy to program \(just think in vectors like in Matlab programming\), and can significantly accelerate applications with data\-level parallelism \(performing the same operation over *alot* of data\) including embedded applications in image/signal processing, crypto, etc\.

The soft vector processor is an effective accelerator for soft\-core CPU\-based systems on FPGAs\. The main benefit is it does not require any hardware design experience or hardware knowledge from the FPGA user to accelerate an application\. Instead of designing hardware accelerators in a hardware description language such as VHDL or Verilog, the FPGA user only needs to write vectorized software code to achieve speedup\. It provides good performance compared to other easy\-to\-use solutions such as [Altera's C2H](http://www.altera.com/products/ip/processors/nios2/tools/c2h/ni2-c2h.html) \(C to hardware\) compiler\. The soft vector processor is scalable in performance and resource usage, meaning the FPGA user can select the desired performance/area tradeoff when generating the soft vector processor by specifying a few parameters\.

See the [research page](https://people.ece.ubc.ca/~jasony/research.htm) for the latest updates\!