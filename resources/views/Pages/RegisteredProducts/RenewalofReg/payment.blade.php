@extends('layout')
@section('title', 'Dashboard')
@section('content')
<!-- Product Details Form Section -->
<div
class="p-8 max-w-7xl mx-auto">
<!-- Form Header -->
<div class="flex justify-between items-center mb-8 pb-4">
    <h2 class="text-2xl font-bold text-white"></h2>
    <div class="flex gap-3 py-3">
        <button
            class="btn btn-secondary">
            Save (Insert)
        </button>
        <a href="/pestControlProductDetails"
            class="btn btn-secondary">
            Exit
        </a>
    </div>
</div>

<!-- Form Grid -->
  <div class="m-8 max-w-2xl">
    <form class="grid grid-cols-1 lg:grid-cols-1 gap-6 p-6 m-4 sm:m-8 lg:m-12 ">
        <!-- Left Column -->
        <div class="space-y-6 p-15">
          <h2>Product Licences:Renewal</h2>
          <div class="space-y-4 mx-20 my-20">
            <h3>Select Product Name, Registration No., Last Issued Licence No.</h3>
            <div>
              <label class="block text-sm font-medium text-white text-opacity-80 mb-2">Product Registration No.</label>
              <select
                  class="w-full px-4 py-3 bg-white bg-opacity-10 border border-white border-opacity-20 rounded-lg text-black focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent backdrop-blur-10 transition-all duration-300">
                  <option value="">PCPB(CR)0000</option>
                  <option value="kenya">PCPB(CR)0000</option>
                  <option value="usa">PCPB(CR)0000</option>
                  <option value="germany">PCPB(CR)0000</option>
                  <option value="india">PCPB(CR)0000</option>
              </select>
            </div>
            <div>
                <label class="block text-sm font-medium text-white text-opacity-80 mb-2">Product Name</label>
                <select
                    class="w-full px-4 py-3 bg-white bg-opacity-10 border border-white border-opacity-20 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent backdrop-blur-10 transition-all duration-300">
                    <option value="">Select product name</option>
                    <option value="agent1">Agent 1</option>
                    <option value="agent2">Agent 2</option>
                    <option value="agent3">Agent 3</option>
                </select>
            </div>

            <div>
                <label class="block text-sm font-medium text-white text-opacity-80 mb-2">Licence NUmber:</label>
                <select
                    class="w-full px-4 py-3 bg-white bg-opacity-10 border border-white border-opacity-20 rounded-lg text-black focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent backdrop-blur-10 transition-all duration-300">
                    <option value="">Licence No</option>
                    <option value="agent1">Agent 1</option>
                    <option value="agent2">Agent 2</option>
                    <option value="agent3">Agent 3</option>
                </select>
            </div>
          </div>
            <!-- Registration Details -->
            <div class="mx-10 my-8 space-y-4">
              <h3 class="col-span-4 text-lg font-semibold text-white mb-4">Licence Renewal Data:</h3>
              
              <div class="grid grid-cols-4 gap-x-6 gap-y-4">
                  <div>
                      <label class="block text-sm font-medium text-white text-opacity-80 mb-2">New Licence No.</label>
                      <input type="text"
                          class="w-full px-4 py-3 bg-white bg-opacity-10 border border-white border-opacity-20 rounded-lg text-white placeholder-white placeholder-opacity-50 focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent backdrop-blur-10 transition-all duration-300">
                  </div>

                  <div>
                      <label class="block text-sm font-medium text-white text-opacity-80 mb-2">Date of Renewal</label>
                      <input type="date" value=""
                          class="w-full px-4 py-3 bg-white bg-opacity-10 border border-white border-opacity-20 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent backdrop-blur-10 transition-all duration-300">
                  </div>

                  <div>
                      <label class="block text-sm font-medium text-white text-opacity-80 mb-2">Duration <i class="text-amber-300">(in Days)</i></label>
                      <input type="number" value="0"
                          class="w-full px-4 py-3 bg-white bg-opacity-10 border border-white border-opacity-20 rounded-lg number-white placeholder-white placeholder-opacity-50 focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent backdrop-blur-10 transition-all duration-300">
                  </div>

                  <div>
                      <label class="block text-sm font-medium text-white text-opacity-80 mb-2">Expire on</label>
                      <input type="date" value="2025-06-09"
                          class="w-full px-4 py-3 bg-white bg-opacity-10 border border-white border-opacity-20 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent backdrop-blur-10 transition-all duration-300">
                  </div>
                  <div class="col-span-2">
                      <label class="block text-sm font-medium text-white text-opacity-80 mb-2">Receipt No.</label>
                      <input type="number"
                          class="w-full px-4 py-3 bg-white bg-opacity-10 border border-white border-opacity-20 rounded-lg text-white placeholder-white placeholder-opacity-50 focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent backdrop-blur-10 transition-all duration-300">
                  </div>
                  <div >
                      <label class="block text-sm font-medium text-white text-opacity-80 mb-2">Dated</label>
                      <input type="date" value="2025-06-09"
                          class="w-full px-4 py-3 bg-white bg-opacity-10 border border-white border-opacity-20 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent backdrop-blur-10 transition-all duration-300">
                  </div>
                  <div>
                      <label class="block text-sm font-medium text-white text-opacity-80 mb-2">Renewal Fee</label>
                      <input type="number"
                        placeholder="0.00"
                        min="0"
                        step="0.01"
                        class="w-full px-4 py-3 bg-white bg-opacity-10 border border-white border-opacity-20 rounded-lg text-white placeholder-white placeholder-opacity-50 focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent backdrop-blur-10 transition-all duration-300">
                  </div>

                  <div class="col-span-4">
                    <div class="flex justify-between flex-wrap items-center text-white">
                      <!-- Radio Buttons Group -->
                      <span class="font-bold text-amber-300">Mode of Payment</span>
                      <div class="flex  item-center justify-center gap-3 border border-solid border-gray-300 border-opacity-25 p-4 rounded-lg">
                        <label class="flex items-center space-x-2">
                          <span>Cash</span>
                          <input type="radio" name="modeofPayment" value="cash"
                                class="w-4 h-4 text-green-500 focus:ring-green-500 bg-white bg-opacity-10 border-white border-opacity-20 rounded">
                        </label>

                        <label class="flex items-center space-x-2">
                          <span>Cheque</span>
                          <input type="radio" name="modeofPayment" value="cheque"
                                class="w-4 h-4 text-green-500 focus:ring-green-500 bg-white bg-opacity-10 border-white border-opacity-20 rounded">

                        </label>

                        <label class="flex items-center space-x-2">
                          <span>MoneyOrder</span>
                          <input type="radio" name="modeofPayment" value="moneyOrder"
                                class="w-4 h-4 text-green-500 focus:ring-green-500 bg-white bg-opacity-10 border-white border-opacity-20 rounded">
 
                        </label>

                        <label class="flex items-center space-x-2">
                          <span>other</span>
                          <input type="radio" name="modeofPayment" value="other"
                                class="w-4 h-4 text-green-500 focus:ring-green-500 bg-white bg-opacity-10 border-white border-opacity-20 rounded">
                        </label>
                      </div>

                      <!-- Checkbox aligned to the right -->
                      <div class="flex flex-col items-center mt-4 md:mt-0">
                        <span class="text-sm text-white text-opacity-80 mb-1">Print Licence Certificate</span>
                        <input type="checkbox" name="isPrint" value="yes"
                              class="w-4 h-4 text-green-500 focus:ring-green-500 bg-white bg-opacity-10 border-white border-opacity-20 rounded">
                      </div>
                    </div>
                  </div>
                  <div class="col-span-4">
                      <label class="block text-sm font-medium text-white text-opacity-80 mb-2">Product Details</label>
                      <textarea rows="3"
                          class="w-full px-4 py-3 bg-white bg-opacity-10 border border-white border-opacity-20 rounded-lg text-white placeholder-white placeholder-opacity-50 focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent backdrop-blur-10 transition-all duration-300 resize-none"></textarea>
                  </div>
                  <div class="col-span-4">
                      <label class="block text-sm font-medium text-white text-opacity-80 mb-2">Conditions under which pest control product is registered</label>
                      <textarea rows="3"
                          class="w-full px-4 py-3 bg-white bg-opacity-10 border border-white border-opacity-20 rounded-lg text-white placeholder-white placeholder-opacity-50 focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent backdrop-blur-10 transition-all duration-300 resize-none"></textarea>
                  </div>
                  <div class="col-span-4">
                      <label class="block text-sm font-medium text-white text-opacity-80 mb-2">Chemical Name</label>
                      <textarea rows="3"
                          class="w-full px-4 py-3 bg-white bg-opacity-10 border border-white border-opacity-20 rounded-lg text-white placeholder-white placeholder-opacity-50 focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent backdrop-blur-10 transition-all duration-300 resize-none"></textarea>
                  </div>
              </div>
          </div> 
        </div>   
    </form>
  </div>
</div>
@endsection
@section('scripts')
<script>
    // Placeholder for interactive chart loading
    document.addEventListener('DOMContentLoaded', function() {
        const chartPlaceholder = document.querySelector('.chart-placeholder');
        setTimeout(() => {
            chartPlaceholder.innerHTML = '📈 Interactive Chart Loaded!';
        }, 2000); // Simulate loading time
    });
</script>
<script>
    // Placeholder for loading spinner
    document.addEventListener('DOMContentLoaded', function() {
        const loadingSpinner = document.querySelector('.loading-spinner');
        setTimeout(() => {
            loadingSpinner.style.display = 'none'; // Hide spinner after loading
        }, 2000); // Simulate loading time
    });
</script>
@endsection
<style>
    input{
        color: white;
        height: 2.5rem;
        background-color: rgba(255, 255, 255, 0.1);
        border: 1px solid rgba(255, 255, 255, 0.2);
    }
    select {
        color: white;
        height: 2.5rem;
        background-color: rgba(255, 255, 255, 0.1);
        border: 1px solid rgba(255, 255, 255, 0.2);
    }
    option{
        color:black;
    }
    textarea {
        color: white;
        background-color: rgba(255, 255, 255, 0.1);
        border: 1px solid rgba(255, 255, 255, 0.2);
        resize: none;
    }
    label {
        color: rgba(255, 255, 255, 0.8);
        font-size: 0.875rem; /* 14px */
        font-weight: 500;
        margin-bottom: 0.5rem; /* 8px */

    }
    h2{
      color:#FBB117; /* Beer */
      font-size: 1.825rem; /*  */
      font-weight: 600;
      margin-bottom: 0.5rem;
      margin-top:0.5rem;
      text-decoration: underline;

    }
    h3 {
        color: #00ff6a; /* Bright green */
        font-size: 1.105rem; /* 18px */
        font-weight: 600;
        margin-top: 0.875rem;
        margin-bottom: 0.5rem; /* 8px */
    }
</style>